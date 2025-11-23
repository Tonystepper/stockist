import { startAutomaticBackup, getBackupSchedulerStatus } from './backupScheduler';
import { query } from './mysql';

/**
 * Initialize backup system on server startup
 * This function checks if automatic backup should be running and starts it
 */
export async function initializeBackupSystem() {
  try {
    console.log('🔄 Initializing backup system...');

    // Check if there's a saved configuration indicating auto-backup should be on
    const schedulerConfig: any = await query(
      `SELECT * FROM backup_scheduler_config WHERE id = 1 LIMIT 1`
    );

    if (schedulerConfig && schedulerConfig.length > 0 && schedulerConfig[0].is_enabled === 1) {
      const config = schedulerConfig[0];
      console.log('✅ Auto-backup was enabled, restarting...');
      
      // Start automatic backup with saved interval
      await startAutomaticBackup(config.interval_minutes || 5);
      
      console.log(`✅ Automatic backup restarted (every ${config.interval_minutes || 5} minutes)`);
    } else {
      console.log('ℹ️ Automatic backup is disabled');
    }
  } catch (error: any) {
    // If table doesn't exist, it means this is first run or feature not configured
    if (error.code === 'ER_NO_SUCH_TABLE') {
      console.log('ℹ️ Backup scheduler config table not found - creating it...');
      
      try {
        // Create the table
        await query(`
          CREATE TABLE IF NOT EXISTS backup_scheduler_config (
            id INT PRIMARY KEY,
            is_enabled TINYINT(1) DEFAULT 0,
            interval_minutes INT DEFAULT 5,
            last_started TIMESTAMP NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        
        // Insert default config
        await query(`
          INSERT INTO backup_scheduler_config (id, is_enabled, interval_minutes)
          VALUES (1, 0, 5)
          ON DUPLICATE KEY UPDATE id = id
        `);
        
        console.log('✅ Backup scheduler config table created');
      } catch (createError: any) {
        console.error('❌ Failed to create backup scheduler config table:', createError.message);
      }
    } else {
      console.error('❌ Error initializing backup system:', error.message);
    }
  }
}
