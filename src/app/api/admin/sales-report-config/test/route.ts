import { NextRequest, NextResponse } from 'next/server'

// GET - Test API endpoint for sales report configuration (mock data)
export async function GET() {
  try {
    // Return mock configuration for testing
    const mockConfig = {
      id: 'test-config-1',
      frequency: 'weekly',
      isActive: true,
      createdBy: 'system',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    return NextResponse.json(mockConfig)
  } catch (error) {
    console.error('Error in test endpoint:', error)
    return NextResponse.json(
      { error: 'Test endpoint error' },
      { status: 500 }
    )
  }
}

// POST - Test endpoint for updating configuration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { frequency, createdBy } = body

    if (!frequency || !['daily', 'weekly', 'monthly', 'yearly'].includes(frequency)) {
      return NextResponse.json(
        { error: 'Valid frequency is required (daily, weekly, monthly, yearly)' },
        { status: 400 }
      )
    }

    // Return mock updated configuration
    const mockConfig = {
      id: 'test-config-1',
      frequency,
      isActive: true,
      createdBy: createdBy || 'admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    return NextResponse.json(mockConfig)
  } catch (error) {
    console.error('Error in test endpoint:', error)
    return NextResponse.json(
      { error: 'Test endpoint error' },
      { status: 500 }
    )
  }
}