const mysql = require('mysql2/promise');

async function checkSchema() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Landbase90!',
    database: 'wholesale_db'
  });

  try {
    const [cols] = await connection.execute('SHOW COLUMNS FROM products');
    console.log('\n📋 Products table columns:');
    cols.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });
    
    const [catCols] = await connection.execute('SHOW COLUMNS FROM categories');
    console.log('\n📋 Categories table columns:');
    catCols.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });
    
    const [products] = await connection.execute('SELECT COUNT(*) as count FROM products');
    console.log(`\n✅ Total products in database: ${products[0].count}`);
    
    const [categories] = await connection.execute('SELECT COUNT(*) as count FROM categories');
    console.log(`✅ Total categories in database: ${categories[0].count}`);
  } finally {
    await connection.end();
  }
}

checkSchema();
