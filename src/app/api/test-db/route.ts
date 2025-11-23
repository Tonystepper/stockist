import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

// Simple test endpoint to verify database connection
export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Test API called - checking database connection');

    // Simple query to test database connection
    const result = await query('SELECT 1 as test, NOW() as timestamp');

    console.log('✅ Database connection successful:', result[0]);

    return NextResponse.json({
      success: true,
      message: 'Database connection working',
      data: result[0],
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Test API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Database connection failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}