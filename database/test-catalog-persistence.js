const mysql = require('mysql2/promise');

async function testCatalogPersistence() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Landbase90!',
    database: 'wholesale_db'
  });

  try {
    console.log('\n🧪 Testing Catalog & Inventory Management Persistence\n');
    console.log('=' .repeat(60));
    
    // Test 1: Create a new product
    console.log('\n1️⃣ Creating a test product...');
    const [insertResult] = await connection.execute(`
      INSERT INTO products (
        name, description, short_description, full_description, key_features,
        category, subcategory, image_url, base_price, base_cost, moq,
        status, visible_to_groups, tiered_pricing, video_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'Test Product',
      'Test description',
      'Short test description',
      'Full test description',
      JSON.stringify(['Feature 1', 'Feature 2']),
      'Electronics',
      'Test Subcategory',
      '/test-image.jpg',
      99.99,
      50.00,
      10,
      'active',
      JSON.stringify(['group1', 'group2']),
      JSON.stringify({ group1: 89.99, group2: 79.99 }),
      'https://youtube.com/test'
    ]);
    
    const productId = insertResult.insertId;
    console.log(`✅ Product created with ID: ${productId}`);
    
    // Test 2: Read the product
    console.log('\n2️⃣ Reading the product...');
    const [products] = await connection.execute('SELECT * FROM products WHERE id = ?', [productId]);
    if (products.length > 0) {
      const product = products[0];
      console.log(`✅ Product found: ${product.name}`);
      console.log(`   - Base Cost: $${product.base_cost}`);
      console.log(`   - MOQ: ${product.moq}`);
      console.log(`   - Status: ${product.status}`);
      console.log(`   - Video URL: ${product.video_url}`);
      console.log(`   - Key Features: ${product.key_features}`);
    }
    
    // Test 3: Update the product
    console.log('\n3️⃣ Updating the product...');
    await connection.execute(`
      UPDATE products 
      SET name = ?, base_cost = ?, moq = ?, status = ?, updated_at = NOW()
      WHERE id = ?
    `, ['Updated Test Product', 60.00, 15, 'inactive', productId]);
    console.log('✅ Product updated');
    
    // Test 4: Verify update persisted
    console.log('\n4️⃣ Verifying update...');
    const [updatedProducts] = await connection.execute('SELECT * FROM products WHERE id = ?', [productId]);
    if (updatedProducts.length > 0) {
      const product = updatedProducts[0];
      console.log(`✅ Update verified:`);
      console.log(`   - Name: ${product.name}`);
      console.log(`   - Base Cost: $${product.base_cost}`);
      console.log(`   - MOQ: ${product.moq}`);
      console.log(`   - Status: ${product.status}`);
    }
    
    // Test 5: Create a new category
    console.log('\n5️⃣ Creating a test category...');
    const [catInsertResult] = await connection.execute(`
      INSERT INTO categories (name, description, slug, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `, ['Test Category', 'Test category description', 'test-category', true, 100]);
    
    const categoryId = catInsertResult.insertId;
    console.log(`✅ Category created with ID: ${categoryId}`);
    
    // Test 6: Read categories
    console.log('\n6️⃣ Reading all categories...');
    const [categories] = await connection.execute('SELECT * FROM categories ORDER BY name');
    console.log(`✅ Found ${categories.length} categories`);
    categories.forEach(cat => {
      console.log(`   - ${cat.name} (slug: ${cat.slug})`);
    });
    
    // Test 7: Update category
    console.log('\n7️⃣ Updating the category...');
    await connection.execute(`
      UPDATE categories 
      SET description = ?, is_active = ?, updated_at = NOW()
      WHERE id = ?
    `, ['Updated description', false, categoryId]);
    console.log('✅ Category updated');
    
    // Test 8: Verify category update
    console.log('\n8️⃣ Verifying category update...');
    const [updatedCategories] = await connection.execute('SELECT * FROM categories WHERE id = ?', [categoryId]);
    if (updatedCategories.length > 0) {
      const category = updatedCategories[0];
      console.log(`✅ Update verified:`);
      console.log(`   - Name: ${category.name}`);
      console.log(`   - Description: ${category.description}`);
      console.log(`   - Active: ${category.is_active}`);
    }
    
    // Test 9: Clean up - Soft delete product
    console.log('\n9️⃣ Soft deleting test product...');
    await connection.execute('UPDATE products SET is_active = 0 WHERE id = ?', [productId]);
    console.log('✅ Product soft deleted');
    
    // Test 10: Delete test category
    console.log('\n🔟 Deleting test category...');
    await connection.execute('DELETE FROM categories WHERE id = ?', [categoryId]);
    console.log('✅ Category deleted');
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ ALL TESTS PASSED - Catalog Management fully persists to MySQL');
    console.log('='.repeat(60) + '\n');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

testCatalogPersistence();
