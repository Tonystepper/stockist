import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import mysql from 'mysql2/promise';
import { readFile } from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env.mysql
dotenv.config({ path: join(__dirname, '..', '.env.mysql') });

async function importData() {
  let connection;
  
  try {
    console.log('🚀 Starting JSON to MySQL import...\n');
    
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      port: parseInt(process.env.MYSQL_PORT),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      multipleStatements: true
    });
    
    console.log('✅ Connected to MySQL\n');
    
    // Import Categories
    console.log('📦 Importing categories...');
    const categoriesData = JSON.parse(
      await readFile(join(__dirname, '..', 'data', 'categories.json'), 'utf8')
    );
    
    for (const category of categoriesData.categories) {
      const result = await connection.query(
        `INSERT INTO categories (name, description, image_url, is_active, sort_order, parent_id)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           description = VALUES(description),
           image_url = VALUES(image_url),
           is_active = VALUES(is_active),
           sort_order = VALUES(sort_order),
           parent_id = VALUES(parent_id)`,
        [
          category.name,
          category.description || '',
          category.image_url || null,
          category.isActive ? 1 : 0,
          category.sortOrder || 0,
          category.parentId || null
        ]
      );
    }
    console.log(`   ✅ Imported ${categoriesData.categories.length} categories\n`);
    
    // Import Products
    console.log('📦 Importing products...');
    const productsData = JSON.parse(
      await readFile(join(__dirname, '..', 'data', 'products.json'), 'utf8')
    );
    
    for (const product of productsData.products) {
      await connection.query(
        `INSERT INTO products (
          name, description, short_description, full_description, key_features,
          sku, category, subcategory, image_url, image_urls, image_order,
          base_price, stock_quantity, min_order_quantity, weight, dimensions,
          is_active
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           name = VALUES(name),
           description = VALUES(description),
           base_price = VALUES(base_price),
           stock_quantity = VALUES(stock_quantity)`,
        [
          product.name,
          product.description || '',
          product.shortDescription || '',
          product.fullDescription || '',
          JSON.stringify(product.keyFeatures || []),
          product.sku,
          product.category || null,
          product.subcategory || null,
          product.image || null,
          JSON.stringify(product.images || []),
          JSON.stringify(product.imageOrder || []),
          product.basePrice || 0,
          product.stockQuantity || 0,
          product.moq || 1,
          product.weight || 0,
          JSON.stringify(product.dimensions || {}),
          product.status === 'active' ? 1 : 0
        ]
      );
    }
    console.log(`   ✅ Imported ${productsData.products.length} products\n`);
    
    // Import Announcements
    console.log('📦 Importing announcements...');
    const announcementsData = JSON.parse(
      await readFile(join(__dirname, '..', 'data', 'announcements.json'), 'utf8')
    );
    
    if (announcementsData.announcements && announcementsData.announcements.length > 0) {
      for (const announcement of announcementsData.announcements) {
        await connection.query(
          `INSERT INTO announcements (
            title, content, type, priority, target_audience,
            is_active, starts_at, expires_at, created_by
           )
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE 
             title = VALUES(title),
             content = VALUES(content)`,
          [
            announcement.title,
            announcement.content || '',
            announcement.type || 'general',
            announcement.priority || 'normal',
            announcement.targetAudience || 'all',
            announcement.isActive ? 1 : 0,
            announcement.startDate || null,
            announcement.endDate || null,
            1 // Default created_by admin user
          ]
        );
      }
      console.log(`   ✅ Imported ${announcementsData.announcements.length} announcements\n`);
    } else {
      console.log('   ℹ️  No announcements to import\n');
    }
    
    // Create default admin user if doesn't exist
    console.log('👤 Creating default admin user...');
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await connection.query(
      `INSERT INTO users (email, password_hash, full_name, role, is_active, email_confirmed)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         full_name = VALUES(full_name)`,
      [
        'admin@wholesale.co.ke',
        hashedPassword,
        'System Administrator',
        'admin',
        1,
        1
      ]
    );
    console.log('   ✅ Admin user ready (email: admin@wholesale.co.ke, password: admin123)\n');
    
    // Verify imported data
    console.log('🔍 Verifying imported data...');
    const [categoryCount] = await connection.query('SELECT COUNT(*) as count FROM categories');
    const [productCount] = await connection.query('SELECT COUNT(*) as count FROM products');
    const [announcementCount] = await connection.query('SELECT COUNT(*) as count FROM announcements');
    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');
    
    console.log(`   📊 Categories: ${categoryCount[0].count}`);
    console.log(`   📊 Products: ${productCount[0].count}`);
    console.log(`   📊 Announcements: ${announcementCount[0].count}`);
    console.log(`   📊 Users: ${userCount[0].count}`);
    
    console.log('\n' + '='.repeat(60));
    console.log('🎉 Data import completed successfully!');
    console.log('='.repeat(60));
    console.log('\n✅ Your MySQL database is now ready with sample data!');
    console.log('\n📝 Next steps:');
    console.log('   1. Run: npm run dev');
    console.log('   2. Visit: http://localhost:3000');
    console.log('   3. Login with: admin@wholesale.co.ke / admin123\n');
    
  } catch (error) {
    console.error('❌ Error importing data:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

importData();
