require('dotenv').config({ path: '.env.mysql' });
const mysql = require('mysql2/promise');

async function checkOrdersSchema() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE || 'wholesale_db'
  });

  try {
    console.log('\n=== ORDERS TABLE COLUMNS ===');
    const [columns] = await connection.query('DESCRIBE orders');
    columns.forEach(col => console.log(`${col.Field} (${col.Type})`));
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await connection.end();
  }
}

checkOrdersSchema();
