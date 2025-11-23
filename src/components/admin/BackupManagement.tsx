'use client'

import { useState, useEffect } from 'react'
import {
  CloudArrowDownIcon,
  CloudArrowUpIcon,
  FolderOpenIcon,
  PlayIcon,
  StopIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentArrowDownIcon,
  ServerIcon,
  ComputerDesktopIcon
} from '@heroicons/react/24/outline'

interface BackupStatus {
  isActive: boolean
  lastBackupTime: string | null
  nextBackupTime: string | null
  localSyncEnabled: boolean
  localSyncPath: string | null
  lastLocalSync: string | null
  cloudBackupEnabled: boolean
  backupSize: number
}

interface SyncClientStatus {
  isInstalled: boolean
  isRunning: boolean
  version: string
  lastSync: string | null
  localPath: string | null
  clientName?: string | null
}

interface RestoreResult {
  success: boolean
  message: string
  timestamp: string
  restoredItems: {
    database: boolean
    files: boolean
    configuration: boolean
  }
  errors: string[]
}

export default function BackupManagement() {
  const [backupStatus, setBackupStatus] = useState<BackupStatus | null>(null)
  const [syncStatus, setSyncStatus] = useState<SyncClientStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'status' | 'sync' | 'restore'>('status')
  const [automaticBackupRunning, setAutomaticBackupRunning] = useState(true)

  // Restore form state
  const [restoreFile, setRestoreFile] = useState<File | null>(null)
  const [restoreOptions, setRestoreOptions] = useState({
    restoreDatabase: true,
    restoreFiles: true,
    restoreConfig: false,
    clearExistingData: false
  })
  const [restoreResult, setRestoreResult] = useState<RestoreResult | null>(null)

  // Sync client setup state
  const [syncSetup, setSyncSetup] = useState({
    clientName: '',
    localPath: 'C:\\B2B_Backups\\',
    isConfiguring: false
  })
  
  // Track if user manually changed the path (prevent overwriting by periodic sync)
  const [userModifiedPath, setUserModifiedPath] = useState(false)
  
  // Folder suggestions state
  const [folderSuggestions, setFolderSuggestions] = useState<Array<{name: string, path: string}>>([])
  
  // Folder browser modal state
  const [showFolderBrowser, setShowFolderBrowser] = useState(false)
  const [currentBrowsePath, setCurrentBrowsePath] = useState('C:\\')
  const [folderContents, setFolderContents] = useState<Array<{name: string, path: string, isDirectory: boolean}>>([])
  const [loadingFolders, setLoadingFolders] = useState(false)
  const [availableDrives, setAvailableDrives] = useState<string[]>([])
  const [showDriveSelector, setShowDriveSelector] = useState(false)
  const [showCreateFolder, setShowCreateFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [creatingFolder, setCreatingFolder] = useState(false)
  
  // Backup history state
  const [backupHistory] = useState<Array<{id: string, type: string, timestamp: string, status: string, size: string}>>([
    { id: '1', type: 'Full Backup', timestamp: '2024-01-15 14:30', status: 'completed', size: '2.5 GB' },
    { id: '2', type: 'Incremental', timestamp: '2024-01-14 14:30', status: 'completed', size: '500 MB' },
    { id: '3', type: 'Full Backup', timestamp: '2024-01-13 14:30', status: 'failed', size: '0 MB' },
  ])

  // Backup source browsing state
  const [showLocalBackupBrowser, setShowLocalBackupBrowser] = useState(false)
  const [showCloudBackupBrowser, setShowCloudBackupBrowser] = useState(false)
  const [localBackupFiles, setLocalBackupFiles] = useState<Array<{name: string, path: string, size: number, modified: string}>>([])
  const [cloudBackupFiles, setCloudBackupFiles] = useState<Array<{name: string, path: string, size: number, modified: string}>>([])
  const [selectedBackupPath, setSelectedBackupPath] = useState<string | null>(null)

  // MEGA Cloud Storage state
  const [megaConfig, setMegaConfig] = useState({
    email: '',
    password: '',
    folderPath: '/B2B_Backups'
  })
  const [megaConnected, setMegaConnected] = useState(false)
  const [testingConnection, setTestingConnection] = useState(false)
  const [savingMegaConfig, setSavingMegaConfig] = useState(false)
  const [deletingMegaConfig, setDeletingMegaConfig] = useState(false)

  const handleDownloadBackup = (backupId: string) => {
    alert(`Downloading backup: ${backupId}`)
    // Implement actual download logic
  }

  // Test MEGA cloud connection
  const testMegaConnection = async () => {
    if (!megaConfig.email || !megaConfig.password) {
      setError('Please enter MEGA email and password')
      return
    }

    setTestingConnection(true)
    setError(null)

    try {
      const response = await fetch('/api/backup/cloud/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'mega',
          email: megaConfig.email,
          password: megaConfig.password
        })
      })

      const result = await response.json()
      
      if (result.success) {
        setMegaConnected(true)
        alert('Successfully connected to MEGA!')
      } else {
        setError(result.error || 'Failed to connect to MEGA')
        setMegaConnected(false)
      }
    } catch (err) {
      setError('Network error while testing MEGA connection')
      setMegaConnected(false)
    } finally {
      setTestingConnection(false)
    }
  }

  // Save MEGA configuration
  const saveMegaConfiguration = async () => {
    if (!megaConfig.email || !megaConfig.password) {
      setError('Please enter MEGA email and password')
      return
    }

    setSavingMegaConfig(true)
    setError(null)

    try {
      const response = await fetch('/api/backup/cloud/configure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'mega',
          email: megaConfig.email,
          password: megaConfig.password,
          folderPath: megaConfig.folderPath
        })
      })

      const result = await response.json()
      
      if (result.success) {
        setMegaConnected(true)
        await fetchBackupStatus() // Refresh status
        alert('MEGA configuration saved successfully!')
      } else {
        setError(result.error || 'Failed to save MEGA configuration')
      }
    } catch (err) {
      setError('Network error while saving MEGA configuration')
    } finally {
      setSavingMegaConfig(false)
    }
  }

  // Delete MEGA configuration
  const deleteMegaConfiguration = async () => {
    if (!confirm('Are you sure you want to delete the MEGA cloud storage configuration? This will not delete your backups from MEGA.')) {
      return
    }

    setDeletingMegaConfig(true)
    setError(null)

    try {
      const response = await fetch('/api/backup/cloud/configure', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      })

      const result = await response.json()
      
      if (result.success) {
        // Clear the form
        setMegaConfig({
          email: '',
          password: '',
          folderPath: '/B2B_Backups'
        })
        setMegaConnected(false)
        await fetchBackupStatus() // Refresh status
        alert('MEGA configuration deleted successfully!')
      } else {
        setError(result.error || 'Failed to delete MEGA configuration')
      }
    } catch (err) {
      setError('Network error while deleting MEGA configuration')
    } finally {
      setDeletingMegaConfig(false)
    }
  }

  // Clear cloud backup records (reset backup size)
  const clearCloudRecords = async () => {
    if (!confirm('This will clear all cloud backup records from the database. The backup size will reset to 0. Continue?')) {
      return
    }

    setActionLoading('clearing-records')
    setError(null)

    try {
      const response = await fetch('/api/backup/cloud/clear-records', {
        method: 'POST'
      })

      const result = await response.json()
      
      if (result.success) {
        alert(`Successfully cleared ${result.deletedCount} cloud backup record(s). Backup size has been reset.`)
        await fetchBackupStatus() // Refresh to show updated size
      } else {
        setError(result.error || 'Failed to clear cloud records')
      }
    } catch (err) {
      setError('Network error while clearing cloud records')
    } finally {
      setActionLoading(null)
    }
  }

  // Load MEGA configuration on mount
  const loadMegaConfiguration = async () => {
    try {
      const response = await fetch('/api/backup/cloud/config')
      const result = await response.json()
      
      if (result.success && result.data) {
        setMegaConfig({
          email: result.data.email || '',
          password: result.data.password || '', // Will be masked
          folderPath: result.data.folderPath || '/B2B_Backups'
        })
        setMegaConnected(result.data.isConnected || false)
      }
    } catch (err) {
      console.error('Failed to load MEGA configuration:', err)
    }
  }

  // Check automatic backup scheduler status
  const checkAutomaticBackupStatus = async () => {
    try {
      const response = await fetch('/api/backup/automatic/start')
      const result = await response.json()
      
      if (result.success && result.data) {
        setAutomaticBackupRunning(result.data.isRunning || false)
      }
    } catch (err) {
      console.error('Failed to check automatic backup status:', err)
    }
  }

  // Start automatic backup
  const startAutomaticBackup = async () => {
    setActionLoading('starting-automatic')
    setError(null)

    try {
      // Check actual backend status first
      const statusResponse = await fetch('/api/backup/automatic/start')
      const statusResult = await statusResponse.json()
      
      if (statusResult.success && statusResult.data.isRunning) {
        setAutomaticBackupRunning(true)
        setError('Automatic backup is already running')
        setActionLoading(null)
        return
      }

      // Proceed to start
      const response = await fetch('/api/backup/automatic/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intervalMinutes: 5 }) // Backup every 5 minutes
      })

      const result = await response.json()
      
      if (result.success) {
        setAutomaticBackupRunning(true)
        alert('Automatic backup started! Backups will run every 5 minutes and upload to MEGA cloud.')
        await checkAutomaticBackupStatus() // Refresh status
        await fetchBackupStatus() // Refresh backup status
      } else {
        setError(result.message || 'Failed to start automatic backup')
      }
    } catch (err) {
      setError('Network error while starting automatic backup')
    } finally {
      setActionLoading(null)
    }
  }

  // Stop automatic backup
  const stopAutomaticBackup = async () => {
    setActionLoading('stopping-automatic')
    setError(null)

    try {
      // Check actual backend status first
      const statusResponse = await fetch('/api/backup/automatic/start')
      const statusResult = await statusResponse.json()
      
      if (statusResult.success && !statusResult.data.isRunning) {
        setAutomaticBackupRunning(false)
        setError('Automatic backup is not running')
        setActionLoading(null)
        return
      }

      // Proceed to stop
      const response = await fetch('/api/backup/automatic/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      const result = await response.json()
      
      if (result.success) {
        setAutomaticBackupRunning(false)
        alert('Automatic backup stopped.')
        await checkAutomaticBackupStatus() // Refresh status
      } else {
        setError(result.message || 'Failed to stop automatic backup')
      }
    } catch (err) {
      setError('Network error while stopping automatic backup')
    } finally {
      setActionLoading(null)
    }
  }

  // Browse local backup folder for restore
  const browseLocalBackups = async () => {
    if (!backupStatus?.localSyncPath) {
      setError('No local backup folder configured')
      return
    }

    setShowLocalBackupBrowser(true)
    setActionLoading('browsing')
    setError(null)

    try {
      const response = await fetch('/api/backup/browse-backups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          source: 'local',
          path: backupStatus.localSyncPath 
        })
      })

      const result = await response.json()
      if (result.success) {
        setLocalBackupFiles(result.data.files)
      } else {
        setError(result.error || 'Failed to browse local backups')
      }
    } catch (err) {
      setError('Failed to load local backups')
    } finally {
      setActionLoading(null)
    }
  }

  // Browse cloud backups for restore
  const browseCloudBackups = async () => {
    if (!backupStatus?.cloudBackupEnabled) {
      setError('Cloud backup is not enabled')
      return
    }

    setShowCloudBackupBrowser(true)
    setActionLoading('browsing')
    setError(null)

    try {
      const response = await fetch('/api/backup/browse-backups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'cloud' })
      })

      const result = await response.json()
      if (result.success) {
        setCloudBackupFiles(result.data.files)
      } else {
        setError(result.error || 'Failed to browse cloud backups')
      }
    } catch (err) {
      setError('Failed to load cloud backups')
    } finally {
      setActionLoading(null)
    }
  }

  // Select backup file from local or cloud
  const selectBackupFile = async (filePath: string, source: 'local' | 'cloud') => {
    setActionLoading('loading')
    setError(null)

    try {
      const response = await fetch('/api/backup/load-backup-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath, source })
      })

      const result = await response.json()
      if (result.success) {
        // Decode base64 content
        const binaryString = atob(result.data.content)
        const bytes = new Uint8Array(binaryString.length)
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i)
        }
        
        // Create a File object from the decoded data
        const blob = new Blob([bytes], { type: 'application/octet-stream' })
        const file = new File([blob], result.data.fileName, { type: blob.type })
        
        setRestoreFile(file)
        setSelectedBackupPath(filePath)
        setShowLocalBackupBrowser(false)
        setShowCloudBackupBrowser(false)
        setRestoreResult(null)
      } else {
        setError(result.error || 'Failed to load backup file')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load backup file')
    } finally {
      setActionLoading(null)
    }
  }

  const handleRestoreBackup = async () => {
    await handleRestore()
  }
  
  // Load folder suggestions on component mount
  useEffect(() => {
    const loadSuggestions = async () => {
      try {
        const response = await fetch('/api/backup/browse-folder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ platform: navigator.platform })
        })
        const result = await response.json()
        if (result.success) {
          setFolderSuggestions(result.data.suggestions || [])
        }
      } catch (error) {
        console.error('Failed to load folder suggestions:', error)
        setFolderSuggestions([])
      }
    }
    loadSuggestions()
    loadMegaConfiguration()
    checkAutomaticBackupStatus()
  }, [])

  // Validate local path
  const validateLocalPath = (path: string): { isValid: boolean; message: string } => {
    if (!path.trim()) {
      return { isValid: false, message: 'Path cannot be empty' }
    }

    // Enhanced path validation with more flexibility
    const isWindows = navigator.platform.toLowerCase().includes('win')
    
    if (isWindows) {
      // Windows path patterns (more flexible)
      const windowsPatterns = [
        /^[A-Za-z]:\\.+/, // Standard drive path like C:\Folder
        /^\\\\[^\\]+\\.+/, // UNC path like \\server\share
        /^[A-Za-z]:[^\\]*\\.*/, // Drive with forward slashes converted
        /^%[^%]+%\\.+/ // Environment variable path like %USERPROFILE%\Folder
      ]
      
      const isValidWindows = windowsPatterns.some(pattern => pattern.test(path))
      
      if (!isValidWindows) {
        return { 
          isValid: false, 
          message: 'Please enter a valid Windows path (e.g., C:\\Folder\\, \\\\server\\share, or %USERPROFILE%\\Backups)' 
        }
      }
      
      // Check for Windows-specific invalid characters
      const windowsInvalidChars = /[<>"|?*]/
      if (windowsInvalidChars.test(path)) {
        return { isValid: false, message: 'Path contains invalid characters: < > " | ? *' }
      }
    } else {
      // Unix/Linux/Mac path patterns
      const unixPatterns = [
        /^\/.*/, // Absolute path starting with /
        /^~\/.*/, // Home directory path
        /^\.\/.*/, // Relative path starting with ./
        /^\.\.\/.*/ // Parent directory path starting with ../
      ]
      
      const isValidUnix = unixPatterns.some(pattern => pattern.test(path))
      
      if (!isValidUnix) {
        return { 
          isValid: false, 
          message: 'Please enter a valid path (e.g., /usr/local/, ~/Documents/, or ./backups/)' 
        }
      }
      
      // Unix paths are generally more permissive, but check for null bytes
      if (path.includes('\0')) {
        return { isValid: false, message: 'Path contains null characters' }
      }
    }

    // Check path length (reasonable limits)
    if (path.length > 260 && isWindows) {
      return { isValid: false, message: 'Windows path too long (max 260 characters)' }
    }
    
    if (path.length > 4096 && !isWindows) {
      return { isValid: false, message: 'Path too long (max 4096 characters)' }
    }

    return { isValid: true, message: 'Valid path' }
  }

  // Fetch available drives
  const fetchAvailableDrives = async () => {
    try {
      const response = await fetch('/api/backup/browse-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ getDrives: true })
      })
      const result = await response.json()
      if (result.success) {
        setAvailableDrives(result.data.drives || [])
      }
    } catch (error) {
      console.error('Failed to fetch drives:', error)
    }
  }

  // Browse folders function
  const browseFolders = async (path: string) => {
    setLoadingFolders(true)
    setShowDriveSelector(false)
    try {
      const response = await fetch('/api/backup/browse-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path })
      })
      const result = await response.json()
      if (result.success) {
        setFolderContents(result.data.contents || [])
        setCurrentBrowsePath(result.data.currentPath || path)
      } else {
        alert(result.message || 'Failed to browse folder')
      }
    } catch (error) {
      console.error('Failed to browse folder:', error)
      alert('Failed to browse folder')
    } finally {
      setLoadingFolders(false)
    }
  }

  // Navigate to parent directory
  const navigateToParent = () => {
    const parts = currentBrowsePath.split('\\').filter(p => p)
    if (parts.length <= 1) {
      // At drive root, show drive selector
      setShowDriveSelector(true)
      setFolderContents([])
      return
    }
    const parentPath = currentBrowsePath.split('\\').slice(0, -2).join('\\') + '\\'
    if (parentPath) {
      browseFolders(parentPath)
    }
  }

  // Change drive
  const changeDrive = (drive: string) => {
    browseFolders(drive + '\\')
  }

  // Create new folder
  const createNewFolder = async () => {
    if (!newFolderName.trim()) {
      alert('Please enter a folder name')
      return
    }

    // Validate folder name
    const invalidChars = /[<>:"/\\|?*]/
    if (invalidChars.test(newFolderName)) {
      alert('Folder name contains invalid characters: < > : " / \\ | ? *')
      return
    }

    setCreatingFolder(true)
    try {
      const response = await fetch('/api/backup/create-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          parentPath: currentBrowsePath,
          folderName: newFolderName.trim()
        })
      })
      const result = await response.json()
      
      if (result.success) {
        setNewFolderName('')
        setShowCreateFolder(false)
        // Refresh the folder list
        await browseFolders(currentBrowsePath)
        alert('Folder created successfully!')
      } else {
        alert(result.message || 'Failed to create folder')
      }
    } catch (error) {
      console.error('Failed to create folder:', error)
      alert('Failed to create folder')
    } finally {
      setCreatingFolder(false)
    }
  }

  // Select folder and close browser
  const selectFolder = (path: string) => {
    setSyncSetup({ ...syncSetup, localPath: path })
    setUserModifiedPath(true) // Mark as manually modified
    setShowFolderBrowser(false)
  }

  useEffect(() => {
    fetchBackupStatus()
    fetchSyncStatus()
    
    // Set up periodic status updates
    const interval = setInterval(() => {
      fetchBackupStatus()
      fetchSyncStatus()
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [])

  const fetchBackupStatus = async () => {
    try {
      const response = await fetch('/api/backup/status')
      const result = await response.json()
      
      if (result.success) {
        setBackupStatus(result.data)
      } else {
        setError(result.error || 'Failed to fetch backup status')
      }
    } catch (err) {
      setError('Network error while fetching backup status')
    } finally {
      setLoading(false)
    }
  }

  const fetchSyncStatus = async () => {
    try {
      console.log('🔍 Fetching sync status...')
      const response = await fetch(`/api/backup/sync/status`)
      
      if (!response.ok) {
        console.error('❌ Response not OK:', response.status, response.statusText)
        // Set default empty state
        setSyncStatus({
          isInstalled: false,
          isRunning: false,
          version: '1.0.0',
          lastSync: null,
          localPath: null,
          clientName: null
        })
        return
      }
      
      const result = await response.json()
      console.log('📦 Sync status result:', result)
      
      if (result.success && result.data) {
        console.log('✅ Setting sync status:', result.data)
        setSyncStatus(result.data)
        
        // Load saved settings into form if they exist
        // Only update if user hasn't manually changed the path
        if (result.data.localPath && !userModifiedPath) {
          console.log('📝 Loading saved path from database:', result.data.localPath)
          setSyncSetup(prev => ({
            ...prev,
            localPath: result.data.localPath,
            clientName: result.data.clientName || prev.clientName
          }))
        } else if (userModifiedPath) {
          console.log('🚫 Skipping path update - user has manually modified it')
        }
      } else {
        console.warn('⚠️ API returned success=false or no data')
        // Set default empty state
        setSyncStatus({
          isInstalled: false,
          isRunning: false,
          version: '1.0.0',
          lastSync: null,
          localPath: null,
          clientName: null
        })
      }
    } catch (err) {
      console.error('❌ Error fetching sync status:', err)
      // Set default empty state on error
      setSyncStatus({
        isInstalled: false,
        isRunning: false,
        version: '1.0.0',
        lastSync: null,
        localPath: null,
        clientName: null
      })
    }
  }

  const handleBackupAction = async (action: 'start' | 'stop' | 'force') => {
    setActionLoading(action)
    setError(null)

    try {
      const response = await fetch('/api/backup/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      })

      const result = await response.json()
      
      if (result.success) {
        await fetchBackupStatus()
        // Show success message
      } else {
        setError(result.error || `Failed to ${action} backup`)
      }
    } catch (err) {
      setError(`Network error during ${action} operation`)
    } finally {
      setActionLoading(null)
    }
  }

  const setupSyncClient = async () => {
    setSyncSetup({ ...syncSetup, isConfiguring: true })
    setError(null)

    try {
      const clientId = `admin_client_${Date.now()}`
      const response = await fetch('/api/backup/sync/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          clientName: syncSetup.clientName || 'Admin Client',
          localPath: syncSetup.localPath
        })
      })

      const result = await response.json()
      
      if (result.success) {
        setUserModifiedPath(false) // Reset flag after successful save
        await fetchSyncStatus()
        alert('Local sync configured successfully!')
      } else {
        setError(result.error || 'Failed to setup sync client')
      }
    } catch (err) {
      setError('Network error during sync setup')
    } finally {
      setSyncSetup({ ...syncSetup, isConfiguring: false })
    }
  }

  const deactivateSyncClient = async () => {
    if (!confirm('Are you sure you want to deactivate local sync? Backups will no longer be copied to your local folder.')) {
      return
    }

    setActionLoading('deactivating-sync')
    setError(null)

    try {
      const response = await fetch('/api/backup/sync/deactivate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      const result = await response.json()
      
      if (result.success) {
        await fetchSyncStatus()
        alert('Local sync deactivated successfully.')
      } else {
        setError(result.error || 'Failed to deactivate sync client')
      }
    } catch (err) {
      setError('Network error during sync deactivation')
    } finally {
      setActionLoading(null)
    }
  }

  const handleRestore = async () => {
    if (!restoreFile) {
      setError('Please select a backup file')
      return
    }

    setActionLoading('restore')
    setError(null)
    setRestoreResult(null)

    try {
      const formData = new FormData()
      formData.append('backupFile', restoreFile)
      formData.append('restoreDatabase', restoreOptions.restoreDatabase.toString())
      formData.append('restoreFiles', restoreOptions.restoreFiles.toString())
      formData.append('restoreConfig', restoreOptions.restoreConfig.toString())
      formData.append('clearExistingData', restoreOptions.clearExistingData.toString())

      const response = await fetch('/api/backup/restore', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()
      
      if (result.success) {
        setRestoreResult(result.data)
      } else {
        setError(result.error || 'Restoration failed')
      }
    } catch (err) {
      setError('Network error during restoration')
    } finally {
      setActionLoading(null)
    }
  }

  const downloadSyncClient = () => {
    // This would typically download a standalone sync client executable
    window.open('/api/backup/sync/download', '_blank')
  }

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleString()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <ArrowPathIcon className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">Loading backup status...</span>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Hybrid Backup Management</h2>
            <p className="text-sm text-gray-600 mt-1">
              Cloud + Local Synchronization with 5-Minute Backup Cycles
            </p>
          </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'status' as const, name: 'Backup Status', icon: CloudArrowUpIcon },
              { id: 'sync' as const, name: 'Local Sync', icon: ComputerDesktopIcon },
              { id: 'restore' as const, name: 'Disaster Recovery', icon: ServerIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <tab.icon className="h-5 w-5 mr-2" />
                  {tab.name}
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'status' && (
            <div className="space-y-6">
              {/* Backup Status Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <CloudArrowUpIcon className="h-8 w-8 text-blue-500" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-blue-600">Automatic Backup</p>
                      <p className="text-lg font-semibold text-blue-900">
                        {automaticBackupRunning ? 'Running' : 'Stopped'}
                      </p>
                      {automaticBackupRunning && (
                        <p className="text-xs text-blue-600 mt-1">Every 5 minutes</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <ClockIcon className="h-8 w-8 text-green-500" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-green-600">Last Backup</p>
                      <p className="text-sm font-semibold text-green-900">
                        {formatDateTime(backupStatus?.lastBackupTime || null)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <DocumentArrowDownIcon className="h-8 w-8 text-purple-500" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-purple-600">Backup Size</p>
                      <p className="text-lg font-semibold text-purple-900">
                        {formatFileSize(backupStatus?.backupSize || 0)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <ComputerDesktopIcon className="h-8 w-8 text-orange-500" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-orange-600">Local Sync</p>
                      <p className="text-lg font-semibold text-orange-900">
                        {backupStatus?.localSyncEnabled ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Backup Controls */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Backup Controls</h3>
                <div className="flex space-x-4">
                  {!automaticBackupRunning ? (
                    <button
                      onClick={startAutomaticBackup}
                      disabled={actionLoading === 'starting-automatic'}
                      className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                    >
                      {actionLoading === 'starting-automatic' ? (
                        <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <PlayIcon className="h-4 w-4 mr-2" />
                      )}
                      Start Automatic Backup
                    </button>
                  ) : (
                    <button
                      onClick={stopAutomaticBackup}
                      disabled={actionLoading === 'stopping-automatic'}
                      className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                    >
                      {actionLoading === 'stopping-automatic' ? (
                        <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <StopIcon className="h-4 w-4 mr-2" />
                      )}
                      Stop Automatic Backup
                    </button>
                  )}

                  <button
                    onClick={() => handleBackupAction('force')}
                    disabled={actionLoading === 'force'}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {actionLoading === 'force' ? (
                      <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CloudArrowUpIcon className="h-4 w-4 mr-2" />
                    )}
                    Force Backup Now
                  </button>
                </div>
              </div>

              {/* Backup Schedule Info */}
              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="text-lg font-medium text-blue-900 mb-2">Backup Schedule</h3>
                <p className="text-blue-700 mb-4">
                  Automatic backups run every 5 minutes, creating complete system snapshots including:
                </p>
                <ul className="list-disc list-inside text-blue-600 space-y-1">
                  <li>Complete database dump (SQL format)</li>
                  <li>All uploaded files and assets (ZIP archive)</li>
                  <li>Critical configuration files</li>
                  <li>Backup manifest with timestamps and checksums</li>
                </ul>
                {backupStatus?.nextBackupTime && (
                  <p className="mt-4 text-sm text-blue-600">
                    <strong>Next backup:</strong> {formatDateTime(backupStatus.nextBackupTime)}
                  </p>
                )}
              </div>

              {/* MEGA Cloud Storage Configuration */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">MEGA Cloud Storage</h3>
                    <p className="text-sm text-gray-600 mt-1">Configure automatic backup to MEGA cloud storage</p>
                  </div>
                  {megaConnected && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full flex items-center">
                      <CheckCircleIcon className="h-4 w-4 mr-1" />
                      Connected
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  {/* MEGA Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      MEGA Email
                    </label>
                    <input
                      type="email"
                      value={megaConfig.email}
                      onChange={(e) => setMegaConfig({ ...megaConfig, email: e.target.value })}
                      placeholder="your-email@example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  {/* MEGA Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      MEGA Password
                    </label>
                    <input
                      type="password"
                      value={megaConfig.password}
                      onChange={(e) => setMegaConfig({ ...megaConfig, password: e.target.value })}
                      placeholder="Enter your MEGA password"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  {/* MEGA Folder Path */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Backup Folder Path in MEGA
                    </label>
                    <input
                      type="text"
                      value={megaConfig.folderPath}
                      onChange={(e) => setMegaConfig({ ...megaConfig, folderPath: e.target.value })}
                      placeholder="/B2B_Backups"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Folder path in your MEGA account where backups will be stored
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-2">
                    <button
                      onClick={testMegaConnection}
                      disabled={testingConnection || !megaConfig.email || !megaConfig.password}
                      className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {testingConnection ? (
                        <>
                          <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        <>
                          <CheckCircleIcon className="h-4 w-4 mr-2" />
                          Test Connection
                        </>
                      )}
                    </button>

                    <button
                      onClick={saveMegaConfiguration}
                      disabled={savingMegaConfig || !megaConfig.email || !megaConfig.password}
                      className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {savingMegaConfig ? (
                        <>
                          <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <CloudArrowUpIcon className="h-4 w-4 mr-2" />
                          Save Configuration
                        </>
                      )}
                    </button>

                    {megaConnected && (
                      <button
                        onClick={deleteMegaConfiguration}
                        disabled={deletingMegaConfig}
                        className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {deletingMegaConfig ? (
                          <>
                            <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                            Deleting...
                          </>
                        ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4 mr-2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg>
                            Delete Configuration
                          </>
                        )}
                      </button>
                    )}

                    <button
                      onClick={clearCloudRecords}
                      disabled={actionLoading === 'clearing-records'}
                      className="flex items-center px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {actionLoading === 'clearing-records' ? (
                        <>
                          <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                          Clearing...
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4 mr-2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                          </svg>
                          Reset Backup Size
                        </>
                      )}
                    </button>
                  </div>

                  {/* Info Box */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                    <div className="flex items-start">
                      <ExclamationTriangleIcon className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium mb-1">How it works:</p>
                        <ul className="list-disc list-inside space-y-1 text-blue-700">
                          <li>Configure your MEGA credentials above</li>
                          <li>Test the connection to ensure it works</li>
                          <li>Save the configuration</li>
                          <li>Click "Start Automatic Backup" button above</li>
                          <li>Backups will be uploaded to MEGA every 5 minutes</li>
                          <li>Click "Stop Backup Service" to pause automatic uploads</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sync' && (
            <div className="space-y-6">
              {/* Local Sync Status */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Local Sync Status</h3>
                {syncStatus?.isInstalled ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Status:</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        syncStatus.isRunning 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {syncStatus.isRunning ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Local Path:</span>
                      <span className="text-sm text-gray-900 font-mono">{syncStatus.localPath}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Last Sync:</span>
                      <span className="text-sm text-gray-900">{formatDateTime(syncStatus.lastSync)}</span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => window.open(syncStatus.localPath || '', '_blank')}
                        className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        <FolderOpenIcon className="h-4 w-4 mr-2" />
                        Open Local Folder
                      </button>
                      <button
                        onClick={downloadSyncClient}
                        className="flex items-center px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                      >
                        <CloudArrowDownIcon className="h-4 w-4 mr-2" />
                        Download Latest Backup
                      </button>
                      {automaticBackupRunning && (
                        <button
                          onClick={stopAutomaticBackup}
                          disabled={actionLoading === 'stopping-automatic'}
                          className="flex items-center px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {actionLoading === 'stopping-automatic' ? (
                            <>
                              <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                              Stopping...
                            </>
                          ) : (
                            <>
                              <StopIcon className="h-4 w-4 mr-2" />
                              Stop Backup Service
                            </>
                          )}
                        </button>
                      )}
                      <button
                        onClick={deactivateSyncClient}
                        disabled={actionLoading === 'deactivating-sync'}
                        className="flex items-center px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {actionLoading === 'deactivating-sync' ? (
                          <>
                            <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                            Deactivating...
                          </>
                        ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4 mr-2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                            Deactivate Local Sync
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ComputerDesktopIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No Sync Client Configured</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Set up local synchronization to automatically download backups to your computer.
                    </p>
                  </div>
                )}
              </div>

              {/* Sync Client Setup */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Configure Local Sync</h3>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="clientName" className="block text-sm font-medium text-gray-700">
                      Client Name
                    </label>
                    <input
                      type="text"
                      id="clientName"
                      value={syncSetup.clientName}
                      onChange={(e) => setSyncSetup({ ...syncSetup, clientName: e.target.value })}
                      placeholder="Admin Workstation"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="localPath" className="block text-sm font-medium text-gray-700">
                      Local Backup Folder
                    </label>
                    <div className="mt-1 flex rounded-md shadow-sm">
                      <input
                        type="text"
                        id="localPath"
                        value={syncSetup.localPath}
                        onChange={(e) => {
                          setSyncSetup({ ...syncSetup, localPath: e.target.value })
                          setUserModifiedPath(true) // Mark as manually modified
                        }}
                        placeholder="C:\B2B_Backups\"
                        className={`flex-1 rounded-l-md focus:ring-1 font-mono ${
                          validateLocalPath(syncSetup.localPath).isValid
                            ? 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                            : 'border-red-300 focus:border-red-500 focus:ring-red-500'
                        }`}
                      />
                      <button
                        type="button"
                        title="Browse for a folder to store backups"
                        onClick={async () => {
                          setShowFolderBrowser(true)
                          await fetchAvailableDrives()
                          browseFolders(syncSetup.localPath || 'C:\\')
                        }}
                        className="rounded-r-md border border-l-0 border-gray-300 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                      >
                        Browse
                      </button>
                    </div>
                    {!validateLocalPath(syncSetup.localPath).isValid && syncSetup.localPath && (
                      <p className="mt-1 text-sm text-red-600">
                        {validateLocalPath(syncSetup.localPath).message}
                      </p>
                    )}
                    {folderSuggestions.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-600 mb-1">Suggested folders:</p>
                        <div className="flex flex-wrap gap-2">
                          {folderSuggestions.map((folder, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSyncSetup({ ...syncSetup, localPath: folder.path })}
                              className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
                            >
                              {folder.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>



                  {/* Client Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Client Name (optional)
                    </label>
                    <input
                      type="text"
                      value={syncSetup.clientName}
                      onChange={(e) => setSyncSetup({ ...syncSetup, clientName: e.target.value })}
                      placeholder="e.g., Main Office PC"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Setup Button */}
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={setupSyncClient}
                      disabled={!validateLocalPath(syncSetup.localPath).isValid || syncSetup.isConfiguring}
                      className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                        validateLocalPath(syncSetup.localPath).isValid && !syncSetup.isConfiguring
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {syncSetup.isConfiguring ? 'Setting up...' : 'Configure Local Sync'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Restore Tab */}
          {activeTab === 'restore' && (
            <div className="space-y-6">
              {/* Restore Instructions */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
                <div className="flex items-start">
                  <ExclamationTriangleIcon className="h-6 w-6 text-amber-600 mr-3 mt-0.5" />
                  <div>
                    <h3 className="text-lg font-semibold text-amber-900 mb-2">⚠️ Disaster Recovery</h3>
                    <p className="text-amber-800 mb-2">
                      Restore your system from a backup file. This will overwrite existing data.
                    </p>
                    <ul className="list-disc list-inside text-sm text-amber-700 space-y-1">
                      <li>Backup your current data before restoring</li>
                      <li>Ensure the backup file is from a trusted source</li>
                      <li>The restore process may take several minutes</li>
                      <li>Users will be temporarily disconnected during restore</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Select Backup Source */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Select Backup Source</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {/* Upload from Computer */}
                  <button
                    onClick={() => document.getElementById('restoreFile')?.click()}
                    className="p-6 border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-center"
                  >
                    <DocumentArrowDownIcon className="mx-auto h-10 w-10 text-blue-600 mb-3" />
                    <h4 className="font-semibold text-gray-900 mb-1">Upload File</h4>
                    <p className="text-xs text-gray-600">Select a backup file from your computer</p>
                  </button>

                  {/* From Local Backup Folder */}
                  <button
                    onClick={browseLocalBackups}
                    disabled={!backupStatus?.localSyncPath}
                    className={`p-6 border-2 rounded-lg transition-all text-center ${
                      backupStatus?.localSyncPath
                        ? 'border-gray-300 hover:border-green-500 hover:bg-green-50'
                        : 'border-gray-200 bg-gray-50 cursor-not-allowed'
                    }`}
                  >
                    <FolderOpenIcon className={`mx-auto h-10 w-10 mb-3 ${
                      backupStatus?.localSyncPath ? 'text-green-600' : 'text-gray-400'
                    }`} />
                    <h4 className={`font-semibold mb-1 ${
                      backupStatus?.localSyncPath ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      Local Backup Folder
                    </h4>
                    <p className="text-xs text-gray-600 truncate">
                      {backupStatus?.localSyncPath || 'Not configured'}
                    </p>
                  </button>

                  {/* From Cloud Backup */}
                  <button
                    onClick={browseCloudBackups}
                    disabled={!backupStatus?.cloudBackupEnabled}
                    className={`p-6 border-2 rounded-lg transition-all text-center ${
                      backupStatus?.cloudBackupEnabled
                        ? 'border-gray-300 hover:border-purple-500 hover:bg-purple-50'
                        : 'border-gray-200 bg-gray-50 cursor-not-allowed'
                    }`}
                  >
                    <CloudArrowDownIcon className={`mx-auto h-10 w-10 mb-3 ${
                      backupStatus?.cloudBackupEnabled ? 'text-purple-600' : 'text-gray-400'
                    }`} />
                    <h4 className={`font-semibold mb-1 ${
                      backupStatus?.cloudBackupEnabled ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      Cloud Backup
                    </h4>
                    <p className="text-xs text-gray-600">
                      {backupStatus?.cloudBackupEnabled ? 'Restore from cloud storage' : 'Not enabled'}
                    </p>
                  </button>
                </div>

                {/* Hidden file input */}
                <input
                  type="file"
                  id="restoreFile"
                  accept=".sql,.zip,.tar,.gz"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setRestoreFile(file)
                      setRestoreResult(null)
                    }
                  }}
                  className="hidden"
                />

                {/* Selected File Display */}
                {restoreFile && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <CheckCircleIcon className="h-5 w-5 text-blue-600 mr-2" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">{restoreFile.name}</p>
                          <p className="text-xs text-blue-700">
                            Size: {(restoreFile.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setRestoreFile(null)
                          setRestoreResult(null)
                        }}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                <p className="text-xs text-gray-500 mt-4">
                  💡 Tip: Supported formats include .sql, .zip, .tar, and .gz (Max 500MB)
                </p>
              </div>

              {/* Restore Options */}
              {restoreFile && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Restore Options</h3>
                  
                  <div className="space-y-4">
                    <label className="flex items-start">
                      <input
                        type="checkbox"
                        checked={restoreOptions.restoreDatabase}
                        onChange={(e) => setRestoreOptions({ ...restoreOptions, restoreDatabase: e.target.checked })}
                        className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <div className="ml-3">
                        <span className="text-sm font-medium text-gray-900">Restore Database</span>
                        <p className="text-xs text-gray-600">Restore all database tables and records</p>
                      </div>
                    </label>

                    <label className="flex items-start">
                      <input
                        type="checkbox"
                        checked={restoreOptions.restoreFiles}
                        onChange={(e) => setRestoreOptions({ ...restoreOptions, restoreFiles: e.target.checked })}
                        className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <div className="ml-3">
                        <span className="text-sm font-medium text-gray-900">Restore Files</span>
                        <p className="text-xs text-gray-600">Restore uploaded images and documents</p>
                      </div>
                    </label>

                    <label className="flex items-start">
                      <input
                        type="checkbox"
                        checked={restoreOptions.restoreConfig}
                        onChange={(e) => setRestoreOptions({ ...restoreOptions, restoreConfig: e.target.checked })}
                        className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <div className="ml-3">
                        <span className="text-sm font-medium text-gray-900">Restore Configuration</span>
                        <p className="text-xs text-gray-600">Restore system settings and configurations</p>
                      </div>
                    </label>

                    <div className="border-t border-gray-200 pt-4">
                      <label className="flex items-start">
                        <input
                          type="checkbox"
                          checked={restoreOptions.clearExistingData}
                          onChange={(e) => setRestoreOptions({ ...restoreOptions, clearExistingData: e.target.checked })}
                          className="mt-1 h-4 w-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                        />
                        <div className="ml-3">
                          <span className="text-sm font-medium text-red-900">Clear Existing Data First</span>
                          <p className="text-xs text-red-700">⚠️ This will delete all current data before restoring</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Restore Button */}
                  <div className="mt-6 flex space-x-4">
                    <button
                      onClick={handleRestoreBackup}
                      disabled={actionLoading === 'restore' || !restoreFile}
                      className="flex-1 py-3 px-6 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                      {actionLoading === 'restore' ? (
                        <span className="flex items-center justify-center">
                          <ArrowPathIcon className="h-5 w-5 mr-2 animate-spin" />
                          Restoring...
                        </span>
                      ) : (
                        'Start Restore'
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Restore Result */}
              {restoreResult && (
                <div className={`border rounded-lg p-6 ${
                  restoreResult.success 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start">
                    {restoreResult.success ? (
                      <CheckCircleIcon className="h-6 w-6 text-green-600 mr-3 mt-0.5" />
                    ) : (
                      <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mr-3 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <h3 className={`text-lg font-semibold mb-2 ${
                        restoreResult.success ? 'text-green-900' : 'text-red-900'
                      }`}>
                        {restoreResult.success ? '✓ Restore Completed' : '✗ Restore Failed'}
                      </h3>
                      <p className={`text-sm mb-4 ${
                        restoreResult.success ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {restoreResult.message}
                      </p>

                      {restoreResult.success && (
                        <div className="bg-white rounded-lg p-4 mb-4">
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Restored Components:</h4>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="flex items-center">
                              {restoreResult.restoredItems.database ? (
                                <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
                              ) : (
                                <ExclamationTriangleIcon className="h-5 w-5 text-gray-400 mr-2" />
                              )}
                              <span className="text-sm text-gray-700">Database</span>
                            </div>
                            <div className="flex items-center">
                              {restoreResult.restoredItems.files ? (
                                <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
                              ) : (
                                <ExclamationTriangleIcon className="h-5 w-5 text-gray-400 mr-2" />
                              )}
                              <span className="text-sm text-gray-700">Files</span>
                            </div>
                            <div className="flex items-center">
                              {restoreResult.restoredItems.configuration ? (
                                <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
                              ) : (
                                <ExclamationTriangleIcon className="h-5 w-5 text-gray-400 mr-2" />
                              )}
                              <span className="text-sm text-gray-700">Configuration</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {restoreResult.errors && restoreResult.errors.length > 0 && (
                        <div className="bg-white rounded-lg p-4">
                          <h4 className="text-sm font-semibold text-red-900 mb-2">Errors:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {restoreResult.errors.map((error, idx) => (
                              <li key={idx} className="text-sm text-red-800">{error}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <p className="text-xs text-gray-600 mt-4">
                        Restore completed at: {new Date(restoreResult.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Folder Browser Modal */}
    {showFolderBrowser && (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[80vh] flex flex-col">
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Select Backup Folder</h2>
            <p className="text-sm text-gray-500 mt-1">Navigate to the folder where you want to store backups</p>
          </div>

          {/* Current Path */}
          <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  fetchAvailableDrives()
                  setShowDriveSelector(!showDriveSelector)
                }}
                title="Change Drive"
                className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm rounded font-semibold"
              >
                {currentBrowsePath.split('\\')[0] || 'C:'}
              </button>
              <FolderOpenIcon className="h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={currentBrowsePath}
                onChange={(e) => setCurrentBrowsePath(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    browseFolders(currentBrowsePath)
                  }
                }}
                className="flex-1 px-3 py-1 border border-gray-300 rounded text-sm font-mono"
                placeholder="C:\"
              />
              <button
                onClick={() => browseFolders(currentBrowsePath)}
                disabled={loadingFolders}
                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:bg-gray-400"
              >
                Go
              </button>
              <button
                onClick={() => setShowCreateFolder(true)}
                disabled={loadingFolders}
                title="Create New Folder"
                className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:bg-gray-400"
              >
                + New Folder
              </button>
            </div>
            
            {/* Create Folder Dialog */}
            {showCreateFolder && (
              <div className="mt-2 bg-white border border-green-300 rounded shadow-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Create New Folder</h4>
                <p className="text-xs text-gray-600 mb-3">
                  Enter a name for the new folder in: <span className="font-mono font-medium">{currentBrowsePath}</span>
                </p>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        createNewFolder()
                      } else if (e.key === 'Escape') {
                        setShowCreateFolder(false)
                        setNewFolderName('')
                      }
                    }}
                    placeholder="Folder name"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                    autoFocus
                  />
                  <button
                    onClick={createNewFolder}
                    disabled={creatingFolder || !newFolderName.trim()}
                    className="px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:bg-gray-400"
                  >
                    {creatingFolder ? 'Creating...' : 'Create'}
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateFolder(false)
                      setNewFolderName('')
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 text-sm rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Invalid characters: &lt; &gt; : " / \ | ? *
                </p>
              </div>
            )}
            
            {/* Drive Selector Dropdown */}
            {showDriveSelector && availableDrives.length > 0 && (
              <div className="mt-2 bg-white border border-gray-300 rounded shadow-lg p-2">
                <p className="text-xs text-gray-600 mb-2 px-2">Select a drive:</p>
                <div className="grid grid-cols-4 gap-2">
                  {availableDrives.map((drive) => (
                    <button
                      key={drive}
                      onClick={() => changeDrive(drive)}
                      className="px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded text-center border border-blue-200 transition-colors"
                    >
                      <ServerIcon className="h-6 w-6 mx-auto mb-1 text-blue-600" />
                      <span className="font-semibold text-sm text-gray-900">{drive}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Folder Contents */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {loadingFolders ? (
              <div className="flex items-center justify-center py-12">
                <ArrowPathIcon className="h-8 w-8 text-blue-600 animate-spin" />
                <span className="ml-3 text-gray-600">Loading...</span>
              </div>
            ) : showDriveSelector ? (
              <div className="py-8">
                <div className="text-center mb-6">
                  <ServerIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Select a Drive</h3>
                  <p className="mt-1 text-sm text-gray-500">Choose which partition to browse</p>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {availableDrives.map((drive) => (
                    <button
                      key={drive}
                      onClick={() => changeDrive(drive)}
                      className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-lg border-2 border-blue-200 hover:border-blue-400 transition-all shadow-sm hover:shadow-md"
                    >
                      <ServerIcon className="h-10 w-10 mx-auto mb-2 text-blue-600" />
                      <span className="font-bold text-xl text-gray-900">{drive}</span>
                      <p className="text-xs text-gray-600 mt-1">Local Drive</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                {/* Parent Directory Button */}
                <button
                  onClick={navigateToParent}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded hover:bg-gray-100 text-left border-b border-gray-100"
                >
                  <FolderOpenIcon className="h-5 w-5 text-gray-400" />
                  <span className="font-medium text-gray-700">..</span>
                  <span className="text-sm text-gray-500">(Go Back)</span>
                </button>

                {/* Folder List */}
                {folderContents.filter(item => item.isDirectory).map((folder, idx) => (
                  <button
                    key={idx}
                    onClick={() => browseFolders(folder.path)}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded hover:bg-blue-50 text-left group"
                  >
                    <FolderOpenIcon className="h-5 w-5 text-yellow-500 group-hover:text-yellow-600" />
                    <span className="font-medium text-gray-900 group-hover:text-blue-700">{folder.name}</span>
                  </button>
                ))}

                {folderContents.filter(item => item.isDirectory).length === 0 && (
                  <div className="text-center py-12">
                    <FolderOpenIcon className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-2 text-sm text-gray-500">No folders found in this directory</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Selected: <span className="font-mono font-medium">{currentBrowsePath}</span>
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowFolderBrowser(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => selectFolder(currentBrowsePath)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Select This Folder
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

      {/* Local Backup Browser Modal */}
      {showLocalBackupBrowser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Select Local Backup File</h2>
              <p className="text-sm text-gray-500 mt-1">
                From: {backupStatus?.localSyncPath}
              </p>
            </div>

            {/* Backup Files List */}
            <div className="flex-1 overflow-y-auto p-6">
              {actionLoading === 'browsing' ? (
                <div className="flex items-center justify-center py-12">
                  <ArrowPathIcon className="h-8 w-8 animate-spin text-blue-500 mr-3" />
                  <span className="text-gray-600">Loading backup files...</span>
                </div>
              ) : localBackupFiles.length === 0 ? (
                <div className="text-center py-12">
                  <DocumentArrowDownIcon className="mx-auto h-12 w-12 text-gray-300" />
                  <p className="mt-2 text-sm text-gray-500">No backup files found in this folder</p>
                  <p className="text-xs text-gray-400 mt-1">Supported formats: .sql, .zip, .tar, .gz</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {localBackupFiles.map((file, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectBackupFile(file.path, 'local')}
                      disabled={actionLoading === 'loading'}
                      className="w-full p-4 border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1">
                          <DocumentArrowDownIcon className="h-6 w-6 text-green-600" />
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{file.name}</p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                              <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                              <span>Modified: {new Date(file.modified).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-green-600 font-medium text-sm">
                          Select →
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowLocalBackupBrowser(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cloud Backup Browser Modal */}
      {showCloudBackupBrowser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Select Cloud Backup File</h2>
              <p className="text-sm text-gray-500 mt-1">
                Choose a backup from cloud storage
              </p>
            </div>

            {/* Backup Files List */}
            <div className="flex-1 overflow-y-auto p-6">
              {actionLoading === 'browsing' ? (
                <div className="flex items-center justify-center py-12">
                  <ArrowPathIcon className="h-8 w-8 animate-spin text-blue-500 mr-3" />
                  <span className="text-gray-600">Loading cloud backups...</span>
                </div>
              ) : cloudBackupFiles.length === 0 ? (
                <div className="text-center py-12">
                  <CloudArrowDownIcon className="mx-auto h-12 w-12 text-gray-300" />
                  <p className="mt-2 text-sm text-gray-500">No backup files found in cloud storage</p>
                  <p className="text-xs text-gray-400 mt-1">Supported formats: .sql, .zip, .tar, .gz</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {cloudBackupFiles.map((file, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectBackupFile(file.path, 'cloud')}
                      disabled={actionLoading === 'loading'}
                      className="w-full p-4 border border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1">
                          <CloudArrowDownIcon className="h-6 w-6 text-purple-600" />
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{file.name}</p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                              <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                              <span>Modified: {new Date(file.modified).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-purple-600 font-medium text-sm">
                          Select →
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowCloudBackupBrowser(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}