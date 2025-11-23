import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env.mysql') });

async function testLogin() {
  let connection;
  
  try {
    console.log('🔐 Testing login...\n');
    
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      port: parseInt(process.env.MYSQL_PORT),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE
    });
    
    const email = 'admin@wholesale.co.ke';
    const password = 'admin123';
    
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Password: ${password}\n`);
    
    // Get user from database
    const [users] = await connection.query(
      'SELECT id, email, password_hash, role, is_active FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      console.log('❌ User not found!');
      return;
    }
    
    const user = users[0];
    console.log('👤 User found:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Active: ${user.is_active}`);
    console.log(`   Hash: ${user.password_hash.substring(0, 30)}...\n`);
    
    // Test bcrypt comparison
    console.log('🔍 Testing bcrypt.compare...');
    const isValid = await bcrypt.compare(password, user.password_hash);
    console.log(`   Result: ${isValid ? '✅ VALID' : '❌ INVALID'}\n`);
    
    if (isValid) {
      console.log('🎉 Login would succeed!');
    } else {
      console.log('❌ Login would fail!');
      console.log('\n🔧 Regenerating hash...');
      const newHash = await bcrypt.hash(password, 10);
      console.log(`   New hash: ${newHash.substring(0, 30)}...`);
      
      const testNew = await bcrypt.compare(password, newHash);
      console.log(`   New hash test: ${testNew ? '✅ VALID' : '❌ INVALID'}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testLogin();
