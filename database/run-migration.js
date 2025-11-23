const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Landbase90!',
    database: 'wholesale_db',
    multipleStatements: true
  });

  try {
    const sqlFile = path.join(__dirname, 'add-product-columns.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Split SQL statements and run them one by one
    const statements = sql.split(';').filter(stmt => stmt.trim().length > 0 && !stmt.trim().startsWith('--'));
    
    console.log('🔄 Running migration...');
    let successCount = 0;
    let skipCount = 0;
    
    for (const statement of statements) {
      try {
        await connection.query(statement);
        successCount++;
      } catch (error) {
        // Skip if column already exists
        if (error.code === 'ER_DUP_FIELDNAME') {
          console.log(`⏭️ Skipped: ${error.message}`);
          skipCount++;
        } else {
          throw error;
        }
      }
    }
    
    console.log(`✅ Migration completed: ${successCount} statements executed, ${skipCount} skipped`);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

runMigration();
