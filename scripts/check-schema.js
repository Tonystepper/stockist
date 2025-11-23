require('dotenv').config({ path: '.env.mysql' });
const mysql = require('mysql2/promise');

async function checkSchema() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE || 'wholesale_db'
  });

  try {
    console.log('\n=== COMPANY_ADDRESSES TABLE ===');
    const [addressColumns] = await connection.query('DESCRIBE company_addresses');
    addressColumns.forEach(col => console.log(`${col.Field} (${col.Type})`));

    console.log('\n=== PRODUCTS TABLE ===');
    const [productColumns] = await connection.query('DESCRIBE products');
    productColumns.forEach(col => console.log(`${col.Field} (${col.Type})`));

    console.log('\n=== ANNOUNCEMENTS TABLE ===');
    const [announcementColumns] = await connection.query('DESCRIBE announcements');
    announcementColumns.forEach(col => console.log(`${col.Field} (${col.Type})`));

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await connection.end();
  }
}

checkSchema();
