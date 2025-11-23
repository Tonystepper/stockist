const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config({ path: '.env.mysql' });

async function setupDatabase() {
  console.log('🚀 Setting up MySQL database...\n');

  const config = {
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    multipleStatements: true
  };

  let connection;

  try {
    // Connect to MySQL server (without database)
    console.log('📡 Connecting to MySQL server...');
    connection = await mysql.createConnection(config);
    console.log('✅ Connected to MySQL server\n');

    // Create database if it doesn't exist
    const dbName = process.env.MYSQL_DATABASE || 'wholesale_db';
    console.log(`📊 Creating database '${dbName}' if it doesn't exist...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database '${dbName}' ready\n`);

    // Use the database
    await connection.query(`USE \`${dbName}\``);

    // Read and execute schema
    console.log('📜 Reading MySQL schema...');
    const schemaPath = path.join(__dirname, '..', 'database', 'mysql-schema.sql');
    const schema = await fs.readFile(schemaPath, 'utf8');
    console.log('✅ Schema file loaded\n');

    console.log('🏗️  Executing schema (creating tables)...');
    await connection.query(schema);
    console.log('✅ All tables created successfully\n');

    // Verify tables
    console.log('🔍 Verifying tables...');
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`✅ Found ${tables.length} tables:\n`);
    
    tables.forEach((table, index) => {
      const tableName = Object.values(table)[0];
      console.log(`   ${(index + 1).toString().padStart(2, ' ')}. ${tableName}`);
    });

    console.log('\n' + '='.repeat(60));
    console.log('🎉 MySQL database setup completed successfully!');
    console.log('='.repeat(60));
    console.log(`\n📊 Database: ${dbName}`);
    console.log(`🏗️  Tables: ${tables.length}`);
    console.log(`🔗 Host: ${config.host}:${config.port}`);
    console.log(`👤 User: ${config.user}\n`);

    console.log('Next steps:');
    console.log('1. Run: node scripts/export-supabase-data.js');
    console.log('2. Run: node scripts/import-to-mysql.js');
    console.log('3. Update .env.local to use MySQL');
    console.log('4. Migrate API routes to use MySQL\n');

  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Tip: Check your MySQL credentials in .env.mysql');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Tip: Make sure MySQL server is running');
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();
