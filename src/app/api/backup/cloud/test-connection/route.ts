import { NextRequest, NextResponse } from 'next/server';
import { getMegaService } from '@/lib/megaCloudService';

export async function POST(request: NextRequest) {
  try {
    const { provider, email, password } = await request.json();

    if (!provider || !email || !password) {
      return NextResponse.json({
        success: false,
        error: 'Provider, email, and password are required'
      }, { status: 400 });
    }

    if (provider !== 'mega') {
      return NextResponse.json({
        success: false,
        error: 'Only MEGA provider is currently supported'
      }, { status: 400 });
    }

    console.log('Testing MEGA connection for:', email);

    // Test MEGA connection using real megajs library
    const megaService = getMegaService();
    const result = await megaService.testConnection(email, password);

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message,
        data: {
          email: email,
          connected: true,
          accountInfo: result.accountInfo
        }
      });
    } else {
      return NextResponse.json({
        success: false,
        error: result.message
      }, { status: 401 });
    }

  } catch (error: any) {
    console.error('Error testing MEGA connection:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to connect to MEGA'
    }, { status: 500 });
  }
}
