import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '..', '.env.mysql') });

async function resetAdminPassword() {
  let connection;
  
  try {
    console.log('🔐 Resetting admin password...\n');
    
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      port: parseInt(process.env.MYSQL_PORT),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE
    });
    
    console.log('✅ Connected to MySQL\n');
    
    // Hash the password
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    console.log('🔑 New password hash generated');
    console.log(`   Password: ${password}`);
    console.log(`   Hash: ${hashedPassword.substring(0, 30)}...\n`);
    
    // Update admin user
    const [result] = await connection.query(
      `UPDATE users 
       SET password_hash = ?, 
           email_confirmed = 1, 
           is_active = 1,
           updated_at = NOW()
       WHERE email = ?`,
      [hashedPassword, 'admin@wholesale.co.ke']
    );
    
    console.log(`✅ Admin password updated successfully!\n`);
    
    // Verify the user
    const [users] = await connection.query(
      'SELECT id, email, full_name, role, is_active, email_confirmed FROM users WHERE email = ?',
      ['admin@wholesale.co.ke']
    );
    
    if (users.length > 0) {
      console.log('👤 Admin User Details:');
      console.log(`   ID: ${users[0].id}`);
      console.log(`   Email: ${users[0].email}`);
      console.log(`   Name: ${users[0].full_name}`);
      console.log(`   Role: ${users[0].role}`);
      console.log(`   Active: ${users[0].is_active ? 'Yes' : 'No'}`);
      console.log(`   Email Confirmed: ${users[0].email_confirmed ? 'Yes' : 'No'}`);
      console.log('\n' + '='.repeat(60));
      console.log('🎉 Password reset complete!');
      console.log('='.repeat(60));
      console.log('\n📝 Login Credentials:');
      console.log('   Email: admin@wholesale.co.ke');
      console.log('   Password: admin123\n');
    } else {
      console.log('❌ Admin user not found!');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

resetAdminPassword();
