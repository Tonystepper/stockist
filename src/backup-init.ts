import { hybridBackupService } from './lib/backupService'

// Initialize backup service on server startup
async function initializeBackupSystem() {
  try {
    console.log('🔄 Initializing Hybrid Backup System...')
    await hybridBackupService.initialize()
    console.log('✅ Backup system initialized successfully')
  } catch (error) {
    console.error('❌ Failed to initialize backup system:', error)
  }
}

// Auto-initialize if this is the server environment
if (typeof window === 'undefined') {
  initializeBackupSystem()
}

export { initializeBackupSystem }