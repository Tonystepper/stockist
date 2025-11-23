// Auto-initialize backup system on server startup
import { initializeBackupSystem } from './backupInitializer';

// Run initialization when module is imported
if (typeof window === 'undefined') {
  // Only run on server side
  console.log('🚀 Server starting - initializing backup system...');
  
  // Use setTimeout to avoid blocking server startup
  setTimeout(async () => {
    try {
      await initializeBackupSystem();
    } catch (error) {
      console.error('Failed to auto-initialize backup system:', error);
    }
  }, 3000); // Wait 3 seconds for server to fully start
}

export {};
