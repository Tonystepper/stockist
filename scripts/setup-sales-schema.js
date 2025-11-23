const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Sales Management Database Schema...\n');

// Read the sales schema SQL file
const schemaPath = path.join(__dirname, '..', 'database', 'sales-schema.sql');

if (!fs.existsSync(schemaPath)) {
  console.error('❌ Sales schema file not found at:', schemaPath);
  process.exit(1);
}

const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

console.log('📁 Schema file loaded successfully');
console.log('📝 Schema includes the following tables:');
console.log('   • sales_reps - Sales representative accounts');
console.log('   • sales_targets - Sales targets by rep and year');
console.log('   • sales_performance - Monthly performance tracking');
console.log('   • sales_tasks - Task assignments for sales reps');
console.log('   • sales_task_attachments - File attachments for tasks');
console.log('   • sales_reports - Sales reports submitted by reps');
console.log('   • sales_report_attachments - Report attachments');
console.log('   • sales_content - Training materials and content');
console.log('   • sales_content_access - Content access permissions');
console.log('   • sales_updates - Announcements and updates');
console.log('   • sales_updates_target_reps - Update targeting');
console.log('   • sales_updates_read_status - Read status tracking');

console.log('\n🔧 Schema Features:');
console.log('   ✅ Role-based access control');
console.log('   ✅ Performance tracking and targets');
console.log('   ✅ Task management system');
console.log('   ✅ Report submission and review');
console.log('   ✅ Content distribution');
console.log('   ✅ Announcement system');
console.log('   ✅ Automatic timestamp updates');
console.log('   ✅ Data integrity constraints');
console.log('   ✅ Optimized indexes');

console.log('\n📋 To apply this schema to your database:');
console.log('\n1. Using Supabase Dashboard:');
console.log('   • Go to your Supabase project dashboard');
console.log('   • Navigate to SQL Editor');
console.log('   • Copy the contents of database/sales-schema.sql');
console.log('   • Paste and execute the SQL');

console.log('\n2. Using psql command line:');
console.log('   psql "your-database-connection-string" -f database/sales-schema.sql');

console.log('\n3. Using Node.js script:');
console.log('   • Ensure your SUPABASE_SERVICE_ROLE_KEY is set in .env.local');
console.log('   • Run: node scripts/setup-sales-db.js');

console.log('\n🎯 After setting up the database:');
console.log('   1. Restart your development server');
console.log('   2. Visit http://localhost:3001/admin');
console.log('   3. Click on "Sales Management" tab');
console.log('   4. Create your first sales representative');
console.log('   5. Test the sales rep login at /sales-rep/login');

console.log('\n📚 Documentation:');
console.log('   • Admin Guide: Marketing managers can manage all sales reps and view analytics');
console.log('   • Sales Rep Guide: Individual dashboards with tasks, reports, and content');
console.log('   • Role Separation: Admins have full access, sales reps see only their data');

console.log('\n✨ Database setup information complete!');
console.log('Please run the SQL schema in your database to enable the sales management system.');