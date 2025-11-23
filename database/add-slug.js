const mysql = require('mysql2/promise');

async function addSlugColumn() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Landbase90!',
    database: 'wholesale_db'
  });

  try {
    await connection.execute('ALTER TABLE categories ADD COLUMN slug VARCHAR(255) AFTER name');
    console.log('✅ Added slug column');
    
    await connection.execute("UPDATE categories SET slug = LOWER(REPLACE(name, ' ', '-')) WHERE slug IS NULL OR slug = ''");
    console.log('✅ Updated category slugs');
  } catch (e) {
    if (e.code === 'ER_DUP_FIELDNAME') {
      console.log('⏭️ Column already exists');
      await connection.execute("UPDATE categories SET slug = LOWER(REPLACE(name, ' ', '-')) WHERE slug IS NULL OR slug = ''");
      console.log('✅ Updated category slugs');
    } else {
      console.error('❌ Error:', e.message);
    }
  } finally {
    await connection.end();
  }
}

addSlugColumn();
