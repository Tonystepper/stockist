const mysql = require('mysql2/promise');

async function cleanup() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Landbase90!',
    database: 'wholesale_db'
  });

  try {
    await connection.execute("DELETE FROM categories WHERE name = 'Test Category'");
    await connection.execute("UPDATE products SET is_active = 0 WHERE name LIKE '%Test Product%'");
    console.log('✅ Cleaned up test data');
  } finally {
    await connection.end();
  }
}

cleanup();
