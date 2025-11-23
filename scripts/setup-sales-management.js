#!/usr/bin/env node

const { supabase } = require('../src/lib/supabase')
const fs = require('fs')
const path = require('path')

async function setupSalesManagement() {
  try {
    console.log('🔧 Setting up Sales Management Schema...')
    
    // Read the schema file
    const schemaPath = path.join(__dirname, '../database/sales-management-schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf8')
    
    // Execute the schema
    const { error } = await supabase.rpc('exec_sql', { sql: schema })
    
    if (error) {
      console.error('❌ Error setting up sales management schema:', error)
      process.exit(1)
    }
    
    console.log('✅ Sales Management Schema setup complete!')
    console.log('')
    console.log('📊 Created tables:')
    console.log('  - regions')
    console.log('  - sales_reps')
    console.log('  - announcements')
    console.log('  - leave_requests')
    console.log('  - leave_balances')
    console.log('  - suggestion_categories')
    console.log('  - suggestions')
    console.log('  - sales_report_config')
    console.log('  - sales_reports')
    console.log('  - sales_report_attachments')
    console.log('')
    console.log('🔍 Created views:')
    console.log('  - announcements_with_regions')
    console.log('  - sales_reps_with_regions')
    console.log('  - suggestions_detailed')
    console.log('  - sales_reports_with_attachments')
    console.log('')
    console.log('🎯 Sample data inserted for testing')
    console.log('')
    console.log('🚀 Sales Management is now connected to Supabase!')
    
  } catch (error) {
    console.error('❌ Failed to setup sales management:', error)
    process.exit(1)
  }
}

// Check if this file is being run directly
if (require.main === module) {
  setupSalesManagement()
}

module.exports = { setupSalesManagement }