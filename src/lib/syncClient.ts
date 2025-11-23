import * as fs from 'fs'
import * as path from 'path'
import * as https from 'https'
import * as http from 'http'
import { URL } from 'url'

export interface SyncConfig {
  serverUrl: string
  clientId: string
  clientName: string
  localPath: string
  apiKey?: string
  syncInterval: number // in milliseconds
}

export interface SyncManifest {
  lastUpdate: string
  fileSize: number
  fileName: string
}

export interface SyncResult {
  success: boolean
  message: string
  timestamp: string
  fileSize?: number
  downloaded?: boolean
}

export class LocalSyncClient {
  private config: SyncConfig
  private syncInterval: NodeJS.Timeout | null = null
  private isRunning = false

  constructor(config: SyncConfig) {
    this.config = config
    this.ensureLocalDirectory()
  }

  /**
   * Ensure the local backup directory exists
   */
  private ensureLocalDirectory(): void {
    if (!fs.existsSync(this.config.localPath)) {
      fs.mkdirSync(this.config.localPath, { recursive: true })
      console.log(`📁 Created local backup directory: ${this.config.localPath}`)
    }
  }

  /**
   * Start the automatic sync process
   */
  async startSync(): Promise<void> {
    if (this.isRunning) {
      console.log('⚠️ Sync client is already running')
      return
    }

    this.isRunning = true
    console.log('🔄 Starting local sync client...')

    // Register with server
    await this.registerWithServer()

    // Perform initial sync
    await this.performSync()

    // Set up automatic sync interval (5 minutes)
    this.syncInterval = setInterval(async () => {
      try {
        await this.performSync()
      } catch (error) {
        console.error('❌ Sync error:', error)
      }
    }, this.config.syncInterval)

    console.log(`✅ Sync client started (${this.config.syncInterval / 1000 / 60} min intervals)`)
  }

  /**
   * Stop the sync process
   */
  stopSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
    this.isRunning = false
    console.log('⏹️ Sync client stopped')
  }

  /**
   * Register this client with the server
   */
  private async registerWithServer(): Promise<void> {
    try {
      const registrationData = {
        clientId: this.config.clientId,
        clientName: this.config.clientName,
        localPath: this.config.localPath
      }

      const response = await this.makeHttpRequest(
        `${this.config.serverUrl}/api/backup/sync/register`,
        'POST',
        registrationData
      )

      if (response.success) {
        console.log('📱 Successfully registered with server')
      } else {
        throw new Error(response.error || 'Registration failed')
      }
    } catch (error) {
      console.error('❌ Failed to register with server:', error)
      throw error
    }
  }

  /**
   * Perform a sync operation
   */
  async performSync(): Promise<SyncResult> {
    try {
      console.log('🔄 Checking for backup updates...')

      // Get server manifest
      const serverManifest = await this.getServerManifest()
      
      // Get local manifest
      const localManifest = this.getLocalManifest()

      // Compare timestamps
      const needsUpdate = this.needsUpdate(serverManifest, localManifest)

      if (needsUpdate) {
        console.log('📥 Newer backup available, downloading...')
        const result = await this.downloadBackup(serverManifest)
        
        // Update sync status on server
        await this.updateSyncStatus()
        
        return result
      } else {
        console.log('✅ Local backup is up to date')
        return {
          success: true,
          message: 'Local backup is up to date',
          timestamp: new Date().toISOString(),
          downloaded: false
        }
      }

    } catch (error) {
      console.error('❌ Sync failed:', error)
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown sync error',
        timestamp: new Date().toISOString(),
        downloaded: false
      }
    }
  }

  /**
   * Get server manifest
   */
  private async getServerManifest(): Promise<SyncManifest> {
    const response = await this.makeHttpRequest(
      `${this.config.serverUrl}/api/backup/sync/manifest`,
      'GET'
    )

    if (!response.success) {
      throw new Error('Failed to get server manifest')
    }

    return response.data
  }

  /**
   * Get local manifest
   */
  private getLocalManifest(): SyncManifest | null {
    const manifestPath = path.join(this.config.localPath, 'sync-manifest.json')
    
    if (!fs.existsSync(manifestPath)) {
      return null
    }

    try {
      const manifestContent = fs.readFileSync(manifestPath, 'utf-8')
      return JSON.parse(manifestContent)
    } catch (error) {
      console.error('Error reading local manifest:', error)
      return null
    }
  }

  /**
   * Check if update is needed
   */
  private needsUpdate(serverManifest: SyncManifest, localManifest: SyncManifest | null): boolean {
    if (!localManifest) {
      return true // No local file exists
    }

    const serverTime = new Date(serverManifest.lastUpdate).getTime()
    const localTime = new Date(localManifest.lastUpdate).getTime()

    return serverTime > localTime
  }

  /**
   * Download backup file from server
   */
  private async downloadBackup(serverManifest: SyncManifest): Promise<SyncResult> {
    const backupUrl = `${this.config.serverUrl}/api/backup/sync/download`
    const localFilePath = path.join(this.config.localPath, serverManifest.fileName)
    const tempFilePath = `${localFilePath}.tmp`

    try {
      // Download to temporary file first
      await this.downloadFile(backupUrl, tempFilePath)

      // Verify file size
      const downloadedSize = fs.statSync(tempFilePath).size
      if (downloadedSize !== serverManifest.fileSize) {
        fs.unlinkSync(tempFilePath)
        throw new Error(`File size mismatch. Expected: ${serverManifest.fileSize}, Got: ${downloadedSize}`)
      }

      // Replace existing file (single file overwrite)
      if (fs.existsSync(localFilePath)) {
        fs.unlinkSync(localFilePath) // Remove old backup
      }
      fs.renameSync(tempFilePath, localFilePath)

      // Update local manifest
      this.updateLocalManifest(serverManifest)

      console.log(`✅ Backup downloaded: ${serverManifest.fileName}`)
      return {
        success: true,
        message: 'Backup successfully downloaded and updated',
        timestamp: new Date().toISOString(),
        fileSize: downloadedSize,
        downloaded: true
      }

    } catch (error) {
      // Clean up temp file on error
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath)
      }
      throw error
    }
  }

  /**
   * Download file from URL
   */
  private async downloadFile(url: string, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const file = fs.createWriteStream(filePath)
      const parsedUrl = new URL(url)
      const protocol = parsedUrl.protocol === 'https:' ? https : http

      const request = protocol.get(url, (response) => {
        if (response.statusCode !== 200) {
          reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`))
          return
        }

        response.pipe(file)

        file.on('finish', () => {
          file.close()
          resolve()
        })

        file.on('error', (err) => {
          fs.unlink(filePath, () => {}) // Delete temp file on error
          reject(err)
        })
      })

      request.on('error', (err) => {
        fs.unlink(filePath, () => {}) // Delete temp file on error
        reject(err)
      })

      request.setTimeout(300000, () => { // 5 minute timeout
        request.destroy()
        reject(new Error('Download timeout'))
      })
    })
  }

  /**
   * Update local manifest
   */
  private updateLocalManifest(serverManifest: SyncManifest): void {
    const manifestPath = path.join(this.config.localPath, 'sync-manifest.json')
    fs.writeFileSync(manifestPath, JSON.stringify(serverManifest, null, 2))
  }

  /**
   * Update sync status on server
   */
  private async updateSyncStatus(): Promise<void> {
    try {
      await this.makeHttpRequest(
        `${this.config.serverUrl}/api/backup/sync/status`,
        'POST',
        { clientId: this.config.clientId }
      )
    } catch (error) {
      console.error('Warning: Failed to update sync status on server:', error)
      // Don't throw error here as sync was successful
    }
  }

  /**
   * Force immediate sync
   */
  async forceSync(): Promise<SyncResult> {
    console.log('🔄 Force sync initiated')
    return await this.performSync()
  }

  /**
   * Get sync status
   */
  getSyncStatus(): {
    isRunning: boolean
    config: SyncConfig
    localPath: string
    lastSync: string | null
  } {
    const manifestPath = path.join(this.config.localPath, 'sync-manifest.json')
    let lastSync = null

    if (fs.existsSync(manifestPath)) {
      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
        lastSync = manifest.lastUpdate
      } catch (error) {
        console.error('Error reading sync status:', error)
      }
    }

    return {
      isRunning: this.isRunning,
      config: this.config,
      localPath: this.config.localPath,
      lastSync
    }
  }

  /**
   * Get local backup file info
   */
  getLocalBackupInfo(): {
    exists: boolean
    path?: string
    size?: number
    lastModified?: string
  } {
    const backupPath = path.join(this.config.localPath, 'B2B_System_Backup_LATEST.zip')
    
    if (!fs.existsSync(backupPath)) {
      return { exists: false }
    }

    const stats = fs.statSync(backupPath)
    return {
      exists: true,
      path: backupPath,
      size: stats.size,
      lastModified: stats.mtime.toISOString()
    }
  }

  /**
   * Make HTTP request to server
   */
  private async makeHttpRequest(url: string, method: 'GET' | 'POST', data?: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url)
      const protocol = parsedUrl.protocol === 'https:' ? https : http

      const postData = data ? JSON.stringify(data) : undefined
      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.pathname + parsedUrl.search,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.apiKey && { 'Authorization': `Bearer ${this.config.apiKey}` }),
          ...(postData && { 'Content-Length': Buffer.byteLength(postData) })
        }
      }

      const request = protocol.request(options, (response) => {
        let data = ''
        response.on('data', (chunk) => data += chunk)
        response.on('end', () => {
          try {
            const result = JSON.parse(data)
            resolve(result)
          } catch (error) {
            reject(new Error('Invalid JSON response'))
          }
        })
      })

      request.on('error', reject)
      request.setTimeout(30000, () => {
        request.destroy()
        reject(new Error('Request timeout'))
      })

      if (postData) {
        request.write(postData)
      }
      
      request.end()
    })
  }

  /**
   * Open local backup folder in file explorer
   */
  openLocalFolder(): void {
    const { exec } = require('child_process')
    const platform = process.platform

    let command: string
    
    if (platform === 'win32') {
      command = `explorer "${this.config.localPath}"`
    } else if (platform === 'darwin') {
      command = `open "${this.config.localPath}"`
    } else {
      command = `xdg-open "${this.config.localPath}"`
    }

    exec(command, (error: any) => {
      if (error) {
        console.error('Error opening folder:', error)
      } else {
        console.log('📁 Local backup folder opened')
      }
    })
  }
}

/**
 * Sync Client Manager for handling multiple clients or configurations
 */
export class SyncClientManager {
  private static instance: SyncClientManager
  private clients: Map<string, LocalSyncClient> = new Map()

  static getInstance(): SyncClientManager {
    if (!SyncClientManager.instance) {
      SyncClientManager.instance = new SyncClientManager()
    }
    return SyncClientManager.instance
  }

  /**
   * Create or get sync client
   */
  createClient(config: SyncConfig): LocalSyncClient {
    const existingClient = this.clients.get(config.clientId)
    if (existingClient) {
      existingClient.stopSync() // Stop existing client
    }

    const client = new LocalSyncClient(config)
    this.clients.set(config.clientId, client)
    return client
  }

  /**
   * Get client by ID
   */
  getClient(clientId: string): LocalSyncClient | undefined {
    return this.clients.get(clientId)
  }

  /**
   * Remove client
   */
  removeClient(clientId: string): boolean {
    const client = this.clients.get(clientId)
    if (client) {
      client.stopSync()
      return this.clients.delete(clientId)
    }
    return false
  }

  /**
   * Get all clients
   */
  getAllClients(): LocalSyncClient[] {
    return Array.from(this.clients.values())
  }

  /**
   * Stop all clients
   */
  stopAllClients(): void {
    this.clients.forEach((client) => {
      client.stopSync()
    })
  }
}

// Export default client manager instance
export const syncClientManager = SyncClientManager.getInstance()