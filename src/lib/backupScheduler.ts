import { getMegaService } from './megaCloudService';
import { query } from './mysql';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

interface BackupScheduler {
  intervalId: NodeJS.Timeout | null;
  isRunning: boolean;
  intervalMinutes: number;
}

// Global scheduler instance
const scheduler: BackupScheduler = {
  intervalId: null,
  isRunning: false,
  intervalMinutes: 5 // Default: backup every 5 minutes
};

/**
 * Perform a database backup using Node.js (no mysqldump needed)
 */
async function performDatabaseBackup(): Promise<{ success: boolean; filePath?: string; error?: string }> {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
                      new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
    const fileName = `wholesale_db_backup_${timestamp}.sql`;
    const backupDir = path.join(process.cwd(), 'backups');
    const filePath = path.join(backupDir, fileName);

    // Ensure backup directory exists
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    console.log(`🔄 Starting database backup: ${fileName}`);

    let sqlContent = '-- Database Backup\n';
    sqlContent += `-- Generated: ${new Date().toISOString()}\n`;
    sqlContent += `-- Database: wholesale_db\n\n`;
    sqlContent += 'SET FOREIGN_KEY_CHECKS=0;\n\n';

    try {
      // Get all tables
      const tables: any[] = await query('SHOW TABLES');
      const tableNames = tables.map(t => Object.values(t)[0] as string);

      console.log(`📊 Found ${tableNames.length} tables to backup`);

      for (const tableName of tableNames) {
        console.log(`  ├─ Backing up table: ${tableName}`);
        
        // Get table structure
        const createTable: any[] = await query(`SHOW CREATE TABLE \`${tableName}\``);
        sqlContent += `-- Table: ${tableName}\n`;
        sqlContent += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
        sqlContent += createTable[0]['Create Table'] + ';\n\n';

        // Get table data
        const rows: any[] = await query(`SELECT * FROM \`${tableName}\``);
        
        if (rows.length > 0) {
          sqlContent += `-- Data for table: ${tableName}\n`;
          
          for (const row of rows) {
            const columns = Object.keys(row).map(col => `\`${col}\``).join(', ');
            const values = Object.values(row).map(val => {
              if (val === null) return 'NULL';
              if (val instanceof Date) return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`;
              if (typeof val === 'string') return `'${val.replace(/'/g, "''")}'`;
              return val;
            }).join(', ');
            
            sqlContent += `INSERT INTO \`${tableName}\` (${columns}) VALUES (${values});\n`;
          }
          sqlContent += '\n';
        }
      }
    } catch (queryError: any) {
      console.error('❌ Error querying database:', queryError.message);
      throw new Error(`Database query failed: ${queryError.message}`);
    }

    sqlContent += 'SET FOREIGN_KEY_CHECKS=1;\n';

    // Write to file
    fs.writeFileSync(filePath, sqlContent, 'utf8');

    // Verify file was created
    if (!fs.existsSync(filePath)) {
      throw new Error('Backup file was not created');
    }

    const stats = fs.statSync(filePath);
    console.log(`✅ Database backup completed: ${fileName} (${formatBytes(stats.size)})`);

    // Cleanup old backups from project folder (keep only latest 1)
    try {
      const files = fs.readdirSync(backupDir)
        .filter(f => f.startsWith('wholesale_db_backup_') && f.endsWith('.sql'))
        .map(f => ({
          name: f,
          path: path.join(backupDir, f),
          time: fs.statSync(path.join(backupDir, f)).mtime.getTime()
        }))
        .sort((a, b) => b.time - a.time); // Sort by newest first

      // Keep only the latest backup in project folder
      if (files.length > 1) {
        const filesToDelete = files.slice(1);
        for (const file of filesToDelete) {
          fs.unlinkSync(file.path);
          console.log(`🗑️ Deleted old backup from project: ${file.name}`);
        }
      }
    } catch (cleanupError: any) {
      console.warn('⚠️ Failed to cleanup old project backups:', cleanupError.message);
    }

    return {
      success: true,
      filePath
    };
  } catch (error: any) {
    console.error('❌ Database backup failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Upload backup to MEGA cloud storage
 */
async function uploadToMega(filePath: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Get MEGA configuration from database
    const config: any = await query(
      'SELECT email, password, folder_path FROM cloud_backup_config WHERE provider = ? AND is_active = 1 LIMIT 1',
      ['mega']
    );

    if (!config || config.length === 0) {
      console.log('⚠️ MEGA cloud backup not configured or not active');
      return { success: false, error: 'MEGA not configured' };
    }

    const { email, password, folder_path } = config[0];

    // Connect to MEGA
    const megaService = getMegaService();
    await megaService.connect(email, password, folder_path);

    // Upload file
    const fileName = path.basename(filePath);
    const result = await megaService.uploadBackup(filePath, fileName);

    if (result.success) {
      console.log(`✅ Backup uploaded to MEGA: ${fileName}`);
      
      // Delete all old backups, keep only the latest one
      const deletedCount = await megaService.cleanupOldBackups(1);
      if (deletedCount > 0) {
        console.log(`🗑️ Deleted ${deletedCount} old backup(s) from MEGA to save space`);
      }

      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error: any) {
    console.error('❌ Failed to upload to MEGA:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Copy backup to local sync folder
 */
async function copyToLocalSync(filePath: string): Promise<{ success: boolean; error?: string; localPath?: string }> {
  try {
    // Get active sync clients from database
    const clients: any = await query(
      'SELECT backup_folder FROM backup_clients WHERE is_active = 1 LIMIT 1'
    );

    if (!clients || clients.length === 0) {
      console.log('⚠️ No active local sync client configured');
      return { success: false, error: 'No sync client configured' };
    }

    const syncFolder = clients[0].backup_folder;
    const fileName = path.basename(filePath);
    const destPath = path.join(syncFolder, fileName);

    // Ensure sync folder exists
    if (!fs.existsSync(syncFolder)) {
      fs.mkdirSync(syncFolder, { recursive: true });
      console.log(`📁 Created local sync folder: ${syncFolder}`);
    }

    // Copy file to sync folder
    fs.copyFileSync(filePath, destPath);
    
    // Verify file was copied
    if (!fs.existsSync(destPath)) {
      throw new Error('File was not copied to sync folder');
    }

    const stats = fs.statSync(destPath);
    console.log(`✅ Backup copied to local sync: ${destPath} (${formatBytes(stats.size)})`);

    // Delete all old backups from local folder (keep only the latest)
    try {
      const files = fs.readdirSync(syncFolder)
        .filter(f => f.startsWith('wholesale_db_backup_') && f.endsWith('.sql'))
        .map(f => ({
          name: f,
          path: path.join(syncFolder, f),
          time: fs.statSync(path.join(syncFolder, f)).mtime.getTime()
        }))
        .sort((a, b) => b.time - a.time); // Sort by newest first

      // Keep only the latest, delete the rest
      if (files.length > 1) {
        const filesToDelete = files.slice(1); // Skip the first (newest) file
        for (const file of filesToDelete) {
          fs.unlinkSync(file.path);
          console.log(`🗑️ Deleted old backup from local: ${file.name}`);
        }
      }
    } catch (cleanupError: any) {
      console.warn('⚠️ Failed to cleanup old local backups:', cleanupError.message);
    }

    // Update last_sync time in backup_clients
    await query(
      'UPDATE backup_clients SET last_sync = NOW(), sync_count = sync_count + 1 WHERE backup_folder = ?',
      [syncFolder]
    );

    return { success: true, localPath: destPath };
  } catch (error: any) {
    console.error('❌ Failed to copy to local sync:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Clean up old backup logs to prevent database bloat
 * Keep only the last 100 backup log entries
 */
async function cleanupOldBackupLogs(): Promise<void> {
  try {
    // Get the ID of the 100th most recent log entry
    const result: any = await query(`
      SELECT id FROM backup_logs 
      ORDER BY created_at DESC 
      LIMIT 1 OFFSET 100
    `);

    if (result && result.length > 0) {
      const cutoffId = result[0].id;
      
      // Delete all logs older than the cutoff
      const deleteResult: any = await query(
        'DELETE FROM backup_logs WHERE id < ?',
        [cutoffId]
      );

      if (deleteResult.affectedRows > 0) {
        console.log(`🧹 Cleaned up ${deleteResult.affectedRows} old backup log entries`);
      }
    }
  } catch (error: any) {
    console.warn('⚠️ Failed to cleanup old backup logs:', error.message);
  }
}

/**
 * Clean up expired sessions to prevent database bloat
 * Delete sessions that have already expired
 */
async function cleanupExpiredSessions(): Promise<void> {
  try {
    const deleteResult: any = await query(`
      DELETE FROM sessions 
      WHERE expires_at < NOW()
    `);

    if (deleteResult.affectedRows > 0) {
      console.log(`🧹 Cleaned up ${deleteResult.affectedRows} expired session(s)`);
    }
  } catch (error: any) {
    console.warn('⚠️ Failed to cleanup expired sessions:', error.message);
  }
}

/**
 * Perform complete backup (database + cloud upload + local sync)
 */
export async function performAutomaticBackup(): Promise<void> {
  console.log('\n🚀 ========== AUTOMATIC BACKUP STARTED ==========');
  
  try {
    // Clean up old data before creating new backup
    await cleanupOldBackupLogs();
    await cleanupExpiredSessions();

    // Log backup start to database
    const logResult: any = await query(
      'INSERT INTO backup_logs (backup_type, status, file_name, backup_path) VALUES (?, ?, ?, ?)',
      ['automatic', 'in_progress', 'pending', '']
    );

    const backupLogId = logResult.insertId;
    const startTime = Date.now();

    // Step 1: Create database backup
    const backupResult = await performDatabaseBackup();
    
    if (!backupResult.success) {
      // Update log with failure
      await query(
        'UPDATE backup_logs SET status = ?, error_message = ?, duration_ms = ? WHERE id = ?',
        ['failed', backupResult.error, Date.now() - startTime, backupLogId]
      );
      console.log('❌ ========== AUTOMATIC BACKUP FAILED ==========\n');
      return;
    }

    const filePath = backupResult.filePath!;
    const fileName = path.basename(filePath);
    const fileSize = fs.statSync(filePath).size;

    // Step 2: Copy to local sync folder
    const localSyncResult = await copyToLocalSync(filePath);
    if (localSyncResult.success) {
      console.log(`📂 Local sync: ${localSyncResult.localPath}`);
    }

    // Step 3: Upload to MEGA cloud storage
    const uploadResult = await uploadToMega(filePath);

    // Update backup log
    const status = uploadResult.success ? 'completed' : 'completed_local_only';
    const duration = Date.now() - startTime;

    await query(
      `UPDATE backup_logs 
       SET status = ?, file_name = ?, backup_path = ?, file_size = ?, duration_ms = ?, 
           error_message = ?, cloud_uploaded = ?
       WHERE id = ?`,
      [
        status,
        fileName,
        filePath,
        fileSize,
        duration,
        uploadResult.error || null,
        uploadResult.success ? 1 : 0,
        backupLogId
      ]
    );

    if (uploadResult.success) {
      console.log('✅ ========== AUTOMATIC BACKUP COMPLETED (WITH CLOUD) ==========\n');
    } else {
      console.log('⚠️ ========== AUTOMATIC BACKUP COMPLETED (LOCAL ONLY) ==========\n');
    }

  } catch (error: any) {
    console.error('❌ Automatic backup error:', error.message);
    console.log('❌ ========== AUTOMATIC BACKUP FAILED ==========\n');
  }
}

/**
 * Start automatic backup scheduler
 */
export async function startAutomaticBackup(intervalMinutes: number = 5): Promise<boolean> {
  try {
    if (scheduler.isRunning) {
      console.log('⚠️ Automatic backup is already running');
      return false;
    }

    scheduler.intervalMinutes = intervalMinutes;
    
    // Save scheduler state to database
    try {
      await query(`
        INSERT INTO backup_scheduler_config (id, is_enabled, interval_minutes, last_started)
        VALUES (1, 1, ?, NOW())
        ON DUPLICATE KEY UPDATE 
          is_enabled = 1, 
          interval_minutes = ?, 
          last_started = NOW(),
          updated_at = NOW()
      `, [intervalMinutes, intervalMinutes]);
      console.log('💾 Backup scheduler state saved to database');
    } catch (dbError: any) {
      console.log('⚠️ Could not save scheduler state:', dbError.message);
    }
    
    // Perform initial backup
    console.log('🎯 Starting automatic backup system...');
    await performAutomaticBackup();

    // Schedule recurring backups
    scheduler.intervalId = setInterval(async () => {
      await performAutomaticBackup();
    }, intervalMinutes * 60 * 1000);

    scheduler.isRunning = true;

    console.log(`✅ Automatic backup started (every ${intervalMinutes} minutes)`);
    return true;
  } catch (error: any) {
    console.error('❌ Failed to start automatic backup:', error.message);
    return false;
  }
}

/**
 * Stop automatic backup scheduler
 */
export async function stopAutomaticBackup(): Promise<boolean> {
  try {
    if (!scheduler.isRunning || !scheduler.intervalId) {
      console.log('⚠️ Automatic backup is not running');
      return false;
    }

    clearInterval(scheduler.intervalId);
    scheduler.intervalId = null;
    scheduler.isRunning = false;

    // Save stopped state to database
    try {
      await query(`
        UPDATE backup_scheduler_config 
        SET is_enabled = 0, updated_at = NOW()
        WHERE id = 1
      `);
      console.log('💾 Backup scheduler stopped state saved to database');
    } catch (dbError: any) {
      console.log('⚠️ Could not save scheduler state:', dbError.message);
    }

    console.log('🛑 Automatic backup stopped');
    return true;
  } catch (error: any) {
    console.error('❌ Failed to stop automatic backup:', error.message);
    return false;
  }
}

/**
 * Get backup scheduler status
 */
export function getBackupSchedulerStatus(): { isRunning: boolean; intervalMinutes: number } {
  return {
    isRunning: scheduler.isRunning,
    intervalMinutes: scheduler.intervalMinutes
  };
}

/**
 * Format bytes to human readable string
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
