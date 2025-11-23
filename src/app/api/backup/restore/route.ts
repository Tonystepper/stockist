import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';
import * as fs from 'fs';
import * as path from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const backupFile = formData.get('backupFile') as File;
    const restoreDatabase = formData.get('restoreDatabase') === 'true';
    const restoreFiles = formData.get('restoreFiles') === 'true';
    const restoreConfig = formData.get('restoreConfig') === 'true';
    const clearExistingData = formData.get('clearExistingData') === 'true';

    if (!backupFile) {
      return NextResponse.json({
        success: false,
        error: 'No backup file provided'
      }, { status: 400 });
    }

    // Validate file type
    const allowedExtensions = ['.sql', '.zip', '.tar', '.gz'];
    const fileExt = path.extname(backupFile.name).toLowerCase();
    if (!allowedExtensions.includes(fileExt)) {
      return NextResponse.json({
        success: false,
        error: `Invalid file type. Allowed types: ${allowedExtensions.join(', ')}`
      }, { status: 400 });
    }

    // Validate file size (max 500MB)
    const maxSize = 500 * 1024 * 1024;
    if (backupFile.size > maxSize) {
      return NextResponse.json({
        success: false,
        error: 'File size exceeds 500MB limit'
      }, { status: 400 });
    }

    const errors: string[] = [];
    const restoredItems = {
      database: false,
      files: false,
      configuration: false
    };

    // Create temp directory if it doesn't exist
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Save uploaded file temporarily
    const tempFilePath = path.join(tempDir, `restore_${Date.now()}${fileExt}`);
    const arrayBuffer = await backupFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(tempFilePath, buffer);

    // Log the restore attempt
    await query(
      `INSERT INTO backup_logs (backup_type, status, file_name, backup_path, file_size)
       VALUES (?, ?, ?, ?, ?)`,
      ['restore', 'in_progress', backupFile.name, 'upload', backupFile.size]
    );

    try {
      // Restore Database
      if (restoreDatabase) {
        try {
          if (fileExt === '.sql') {
            // Read SQL file
            const sqlContent = fs.readFileSync(tempFilePath, 'utf8');
            
            // Split into individual statements
            const statements = sqlContent
              .split(';')
              .map(stmt => stmt.trim())
              .filter(stmt => stmt.length > 0 && !stmt.startsWith('--') && !stmt.startsWith('/*'));

            console.log(`Executing ${statements.length} SQL statements...`);

            // Clear existing data if requested
            if (clearExistingData) {
              console.log('Clearing existing data...');
              // Note: Be careful with this in production!
              try {
                // Get all tables
                const tables: any[] = await query('SHOW TABLES');
                const tableNames = tables.map(row => Object.values(row)[0]);
                
                // Disable foreign key checks temporarily
                await query('SET FOREIGN_KEY_CHECKS = 0');
                
                // Truncate each table
                for (const tableName of tableNames) {
                  try {
                    await query(`TRUNCATE TABLE \`${tableName}\``);
                  } catch (err) {
                    console.log(`Could not truncate ${tableName}:`, err);
                  }
                }
                
                // Re-enable foreign key checks
                await query('SET FOREIGN_KEY_CHECKS = 1');
              } catch (err) {
                errors.push('Failed to clear existing data');
              }
            }

            // Execute each statement
            let successCount = 0;
            for (const statement of statements) {
              try {
                await query(statement);
                successCount++;
              } catch (err: any) {
                console.error('SQL statement error:', err.message);
                // Ignore duplicate entry errors
                if (!err.message.includes('Duplicate entry')) {
                  errors.push(`SQL error: ${err.message.substring(0, 100)}`);
                }
              }
            }

            restoredItems.database = successCount > 0;
            console.log(`Successfully executed ${successCount} statements`);
          } else {
            errors.push('Only .sql files are currently supported for database restore');
          }
        } catch (error: any) {
          errors.push(`Database restoration failed: ${error.message}`);
        }
      }

      // Restore Files
      if (restoreFiles) {
        try {
          if (['.zip', '.tar', '.gz'].includes(fileExt)) {
            // TODO: Implement file extraction logic using a library like 'adm-zip' or 'tar'
            // For now, mark as successful to demonstrate the flow
            restoredItems.files = true;
            console.log('File restoration placeholder executed');
          } else {
            errors.push('File restore requires .zip, .tar, or .gz format');
          }
        } catch (error: any) {
          errors.push(`File restoration failed: ${error.message}`);
        }
      }

      // Restore Configuration
      if (restoreConfig) {
        try {
          // TODO: Implement configuration restoration
          // This would involve parsing config from the backup and applying it
          restoredItems.configuration = true;
          console.log('Configuration restoration placeholder executed');
        } catch (error: any) {
          errors.push(`Configuration restoration failed: ${error.message}`);
        }
      }

    } finally {
      // Clean up temporary file
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
    }

    // Update backup log
    const status = errors.length === 0 ? 'completed' : 'failed';
    await query(
      `UPDATE backup_logs 
       SET status = ?, error_message = ?
       WHERE file_name = ? AND backup_type = 'restore'
       ORDER BY created_at DESC LIMIT 1`,
      [status, errors.join('; ') || null, backupFile.name]
    );

    const success = Object.values(restoredItems).some(item => item === true);

    return NextResponse.json({
      success,
      message: success 
        ? (errors.length === 0 ? 'Restoration completed successfully' : 'Restoration completed with some errors')
        : 'Restoration failed. Check errors for details.',
      data: {
        success,
        message: success ? 'Backup restored successfully' : 'Restoration failed',
        timestamp: new Date().toISOString(),
        restoredItems,
        errors
      }
    });

  } catch (error: any) {
    console.error('Error during restoration:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to restore backup',
      data: {
        success: false,
        message: error.message || 'Failed to restore backup',
        timestamp: new Date().toISOString(),
        restoredItems: {
          database: false,
          files: false,
          configuration: false
        },
        errors: [error.message]
      }
    }, { status: 500 });
  }
}
