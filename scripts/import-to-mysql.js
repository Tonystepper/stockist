const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.mysql' });

async function importData() {
  console.log('🚀 Starting MySQL data import from Supabase export...\n');

  const config = {
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'wholesale_db'
  };

  let connection;

  try {
    // Connect to MySQL
    console.log('📡 Connecting to MySQL database...');
    connection = await mysql.createConnection(config);
    console.log('✅ Connected to MySQL\n');

    // Find the latest export file
    const migrationDir = path.join(process.cwd(), 'migration-data');
    console.log(`📂 Looking for export files in: ${migrationDir}`);
    
    const files = await fs.readdir(migrationDir);
    const exportFiles = files.filter(f => f.startsWith('supabase-export-') && f.endsWith('.json'));
    
    if (exportFiles.length === 0) {
      console.error('❌ No export files found! Run: node scripts/export-supabase-data.js first');
      process.exit(1);
    }

    // Use the latest export
    const latestExport = exportFiles.sort().reverse()[0];
    const exportPath = path.join(migrationDir, latestExport);
    console.log(`✅ Found export file: ${latestExport}\n`);

    // Load export data
    console.log('📥 Loading export data...');
    const exportData = JSON.parse(await fs.readFile(exportPath, 'utf8'));
    console.log('✅ Export data loaded\n');

    // Disable foreign key checks
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');

    const importStats = {
      tables: 0,
      records: 0,
      skipped: 0,
      errors: 0
    };

    // Import order (respecting foreign keys)
    const importOrder = [
      'users',
      'categories',
      'products',
      'pricing_tiers',
      'companies',
      'user_companies',
      'company_addresses',
      'company_documents',
      'notifications',
      'order_statuses',
      'orders',
      'order_items',
      'carts',
      'cart_items',
      'shopping_lists',
      'saved_carts',
      'regions',
      'sales_reps',
      'announcements',
      'suggestion_categories',
      'suggestions',
      'leave_types',
      'leave_requests',
      'leave_balances',
      'leave_notifications',
      'sales_transactions',
      'sales_targets',
      'sales_report_config',
      'sales_reports',
      'sales_report_attachments',
      'backup_clients',
      'backup_logs'
    ];

    console.log('📊 Importing data...\n');

    for (const tableName of importOrder) {
      if (!exportData.tables[tableName] || exportData.tables[tableName].count === 0) {
        console.log(`⚠️  Skipping ${tableName} (no data)`);
        importStats.skipped++;
        continue;
      }

      const tableData = exportData.tables[tableName].data;
      console.log(`📋 Importing ${tableName} (${tableData.length} records)...`);

      try {
        for (const record of tableData) {
          // Transform record for MySQL
          const transformedRecord = await transformRecord(tableName, record);
          
          // Build INSERT query
          const keys = Object.keys(transformedRecord);
          const values = keys.map(k => transformedRecord[k]);
          const placeholders = keys.map(() => '?').join(', ');
          const sql = `INSERT INTO ${tableName} (${keys.join(', ')}) VALUES (${placeholders})`;

          try {
            await connection.execute(sql, values);
          } catch (insertError) {
            // Handle duplicate keys gracefully
            if (insertError.code === 'ER_DUP_ENTRY') {
              console.log(`   ⚠️  Duplicate entry skipped`);
            } else {
              throw insertError;
            }
          }
        }

        console.log(`   ✅ Imported ${tableData.length} records\n`);
        importStats.tables++;
        importStats.records += tableData.length;

      } catch (error) {
        console.error(`   ❌ Error importing ${tableName}:`, error.message);
        importStats.errors++;
      }
    }

    // Re-enable foreign key checks
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    // Print summary
    console.log('\n' + '='.repeat(60));
    console.log('📋 IMPORT SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Tables Imported: ${importStats.tables}`);
    console.log(`📊 Records Imported: ${importStats.records}`);
    console.log(`⚠️  Tables Skipped: ${importStats.skipped}`);
    console.log(`❌ Errors: ${importStats.errors}`);
    console.log('='.repeat(60));
    console.log('\n✅ Data import completed!\n');

  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

/**
 * Transform Supabase record to MySQL format
 */
async function transformRecord(tableName, record) {
  const transformed = { ...record };

  // Remove Supabase-specific fields
  delete transformed.id; // Let MySQL auto-increment

  // Handle date fields
  for (const [key, value] of Object.entries(transformed)) {
    // Convert ISO date strings to MySQL datetime format
    if (value && typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
      transformed[key] = new Date(value);
    }

    // Convert JSON arrays to JSON strings for MySQL
    if (Array.isArray(value)) {
      transformed[key] = JSON.stringify(value);
    }

    // Convert objects to JSON strings
    if (value && typeof value === 'object' && !(value instanceof Date)) {
      transformed[key] = JSON.stringify(value);
    }

    // Handle null values
    if (value === null || value === undefined) {
      transformed[key] = null;
    }
  }

  // Special handling for users table
  if (tableName === 'users') {
    // Ensure password_hash exists (for migrated Supabase Auth users)
    if (!transformed.password_hash) {
      // Generate a random password hash (users will need to reset)
      const tempPassword = Math.random().toString(36).slice(-12);
      transformed.password_hash = await bcrypt.hash(tempPassword, 10);
    }
  }

  return transformed;
}

importData();
