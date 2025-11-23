import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env.mysql') });

async function importSupabaseData() {
  let connection;
  
  try {
    console.log('🚀 Importing Supabase data to MySQL...\n');
    
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      port: parseInt(process.env.MYSQL_PORT),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE
    });
    
    console.log('✅ Connected to MySQL\n');
    
    // Import Companies
    console.log('📦 Importing companies...');
    const companies = [
      { business_name: 'Aniira limited', approval_status: 'approved', approved_at: '2025-10-18 13:38:28' },
      { business_name: 'Test Company Ltd', approval_status: 'approved', approved_at: '2025-10-18 14:49:41' },
      { business_name: 'Goshawk', approval_status: 'approved', approved_at: '2025-10-22 12:22:08' },
      { business_name: 'Wholesale Solutions Ltd', approval_status: 'approved', approved_at: '2025-10-22 13:49:25', industry: 'Wholesale Distribution', website: 'https://wholesale-solutions.co.ke' }
    ];
    
    for (const company of companies) {
      await connection.query(
        `INSERT INTO companies (business_name, approval_status, approved_at, is_active, industry, website)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE business_name = VALUES(business_name)`,
        [
          company.business_name,
          company.approval_status,
          company.approved_at,
          1,
          company.industry || null,
          company.website || null
        ]
      );
    }
    console.log(`   ✅ Imported ${companies.length} companies\n`);
    
    // Import Users (with proper password hashes)
    console.log('👤 Importing users...');
    const users = [
      { email: 'admin@wholesale.co.ke', password: 'admin123', full_name: 'Admin User', role: 'admin', is_active: 1, email_confirmed: 1 },
      { email: 'antonymuriira001@gmail.com', password: 'password123', full_name: 'Tony Administrator', phone: '+254726996284', role: 'distributor', is_active: 1, email_confirmed: 1 },
      { email: 'stepperm8@gmail.com', password: 'password123', full_name: 'Antony Muriira', phone: '+254726996284', role: 'distributor', is_active: 1, email_confirmed: 1 },
      { email: 'john.doe.test@example.com', password: 'password123', full_name: 'John Doe', phone: '+254700123456', role: 'distributor', is_active: 1, email_confirmed: 1 },
      { email: 'tony@wholesale.co.ke', password: 'password123', full_name: 'Tony Administrator', phone: '+254700000000', role: 'admin', is_active: 1, email_confirmed: 1 }
    ];
    
    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      await connection.query(
        `INSERT INTO users (email, password_hash, full_name, phone, role, is_active, email_confirmed)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
        [
          user.email,
          hashedPassword,
          user.full_name,
          user.phone || null,
          user.role,
          user.is_active,
          user.email_confirmed
        ]
      );
    }
    console.log(`   ✅ Imported ${users.length} users\n`);
    
    // Import more Products
    console.log('📦 Importing products...');
    const products = [
      {
        name: 'Premium Herbicide 500ml',
        description: 'Professional grade herbicide for agricultural use',
        short_description: 'Professional herbicide for crops',
        sku: 'HERB-500-001',
        category: 'Herbicide',
        base_price: 45.99,
        stock_quantity: 500,
        min_order_quantity: 10,
        is_active: 1
      },
      {
        name: 'Super Insecticide Spray',
        description: 'Fast-acting insecticide for pest control',
        short_description: 'Effective pest control solution',
        sku: 'INSECT-SPRAY-001',
        category: 'Insecticides',
        base_price: 32.50,
        stock_quantity: 300,
        min_order_quantity: 5,
        is_active: 1
      },
      {
        name: 'Advanced Fungicide Treatment',
        description: 'Broad-spectrum fungicide for crop protection',
        short_description: 'Complete fungal protection',
        sku: 'FUNG-ADV-001',
        category: 'Fungicide',
        base_price: 55.00,
        stock_quantity: 200,
        min_order_quantity: 8,
        is_active: 1
      },
      {
        name: 'Organic Fertilizer 25kg',
        description: 'Natural organic fertilizer for healthy crop growth',
        short_description: 'Natural crop nutrition',
        sku: 'FERT-ORG-25',
        category: 'Fertilizers',
        base_price: 28.75,
        stock_quantity: 450,
        min_order_quantity: 20,
        is_active: 1
      },
      {
        name: 'Crop Growth Enhancer',
        description: 'Specialized formula to boost crop yields',
        short_description: 'Maximize your harvest',
        sku: 'GROW-ENH-001',
        category: 'Growth Enhancers',
        base_price: 67.50,
        stock_quantity: 150,
        min_order_quantity: 5,
        is_active: 1
      },
      {
        name: 'Soil pH Stabilizer',
        description: 'Balance soil pH for optimal plant growth',
        short_description: 'Soil pH management solution',
        sku: 'SOIL-PH-001',
        category: 'Soil Management',
        base_price: 41.25,
        stock_quantity: 275,
        min_order_quantity: 10,
        is_active: 1
      },
      {
        name: 'Basic Starter Kit',
        description: 'Essential tools for beginners',
        short_description: 'Starter toolkit for new users',
        sku: 'BSK-001',
        category: 'Tools',
        base_price: 79.99,
        stock_quantity: 100,
        min_order_quantity: 10,
        is_active: 1
      },
      {
        name: 'Premium Software License',
        description: 'Annual software license with premium features',
        short_description: 'Full-featured software license',
        sku: 'PSL-2024-001',
        category: 'Software',
        base_price: 499.99,
        stock_quantity: 25,
        min_order_quantity: 1,
        is_active: 1
      }
    ];
    
    for (const product of products) {
      await connection.query(
        `INSERT INTO products (name, description, short_description, sku, category, base_price, stock_quantity, min_order_quantity, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE stock_quantity = VALUES(stock_quantity)`,
        [
          product.name,
          product.description,
          product.short_description,
          product.sku,
          product.category,
          product.base_price,
          product.stock_quantity,
          product.min_order_quantity,
          product.is_active
        ]
      );
    }
    console.log(`   ✅ Imported ${products.length} products\n`);
    
    // Import Categories
    console.log('📂 Importing categories...');
    const categories = [
      { name: 'Herbicide', description: 'Weed control solutions' },
      { name: 'Insecticides', description: 'Pest control products' },
      { name: 'Fungicide', description: 'Fungal disease prevention' },
      { name: 'Fertilizers', description: 'Crop nutrition products' },
      { name: 'Growth Enhancers', description: 'Yield improvement products' },
      { name: 'Soil Management', description: 'Soil treatment products' },
      { name: 'Tools', description: 'Agricultural tools and equipment' },
      { name: 'Software', description: 'Digital solutions' }
    ];
    
    for (const category of categories) {
      await connection.query(
        `INSERT INTO categories (name, description, is_active)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE description = VALUES(description)`,
        [category.name, category.description, 1]
      );
    }
    console.log(`   ✅ Imported ${categories.length} categories\n`);
    
    // Import Regions
    console.log('🌍 Importing regions...');
    const regions = [
      { name: 'Nairobi', code: 'NRB', is_active: 1 },
      { name: 'Mombasa', code: 'MBA', is_active: 1 },
      { name: 'Kisumu', code: 'KSM', is_active: 1 },
      { name: 'Nakuru', code: 'NKR', is_active: 1 },
      { name: 'Eldoret', code: 'ELD', is_active: 1 }
    ];
    
    for (const region of regions) {
      await connection.query(
        `INSERT INTO regions (name, code, is_active)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [region.name, region.code, region.is_active]
      );
    }
    console.log(`   ✅ Imported ${regions.length} regions\n`);
    
    // Verify imported data
    console.log('🔍 Verifying imported data...');
    const [companyCount] = await connection.query('SELECT COUNT(*) as count FROM companies');
    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');
    const [productCount] = await connection.query('SELECT COUNT(*) as count FROM products');
    const [categoryCount] = await connection.query('SELECT COUNT(*) as count FROM categories');
    const [regionCount] = await connection.query('SELECT COUNT(*) as count FROM regions');
    
    console.log(`   📊 Companies: ${companyCount[0].count}`);
    console.log(`   📊 Users: ${userCount[0].count}`);
    console.log(`   📊 Products: ${productCount[0].count}`);
    console.log(`   📊 Categories: ${categoryCount[0].count}`);
    console.log(`   📊 Regions: ${regionCount[0].count}`);
    
    console.log('\n' + '='.repeat(60));
    console.log('🎉 Supabase data import completed successfully!');
    console.log('='.repeat(60));
    console.log('\n✅ Your MySQL database now has all the Supabase data!');
    console.log('\n📝 Available login credentials:');
    console.log('   • admin@wholesale.co.ke / admin123');
    console.log('   • antonymuriira001@gmail.com / password123');
    console.log('   • tony@wholesale.co.ke / password123\n');
    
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

importSupabaseData();
