#!/usr/bin/env node

const fetch = require('node-fetch')

async function testApiEndpoint() {
  console.log('🔧 Testing Sales Rep API Endpoint...')
  
  const testData = {
    email: 'api.test@example.com',
    firstName: 'API',
    lastName: 'Test',
    phone: '555-9999',
    regionId: '', // Empty like the form might send
    password: 'testpassword123',
    targets: {
      monthly: 5000,
      quarterly: 15000,
      annual: 60000
    }
  }
  
  try {
    console.log('📝 Sending POST request to /api/admin/sales/reps')
    console.log('Data:', JSON.stringify(testData, null, 2))
    
    const response = await fetch('http://localhost:3001/api/admin/sales/reps', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testData)
    })
    
    const responseText = await response.text()
    console.log('📊 Response Status:', response.status)
    console.log('📊 Response Headers:', Object.fromEntries(response.headers.entries()))
    console.log('📊 Response Body:', responseText)
    
    if (response.ok) {
      console.log('✅ API call successful!')
      try {
        const responseData = JSON.parse(responseText)
        console.log('📝 Created rep:', responseData)
      } catch (e) {
        console.log('⚠️  Response is not JSON')
      }
    } else {
      console.error('❌ API call failed!')
      try {
        const errorData = JSON.parse(responseText)
        console.error('Error details:', errorData)
      } catch (e) {
        console.error('Error response (not JSON):', responseText)
      }
    }
    
  } catch (error) {
    console.error('❌ Network error:', error.message)
  }
}

if (require.main === module) {
  testApiEndpoint()
    .then(() => {
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Test failed:', error)
      process.exit(1)
    })
}