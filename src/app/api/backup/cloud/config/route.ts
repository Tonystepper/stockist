import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET(request: NextRequest) {
  try {
    // Get MEGA configuration from database
    const result: any = await query(
      'SELECT provider, email, folder_path, is_active FROM cloud_backup_config WHERE provider = ? LIMIT 1',
      ['mega']
    );

    if (result && result.length > 0) {
      const config = result[0];
      return NextResponse.json({
        success: true,
        data: {
          provider: config.provider,
          email: config.email,
          password: '********', // Never send actual password
          folderPath: config.folder_path,
          isConnected: config.is_active === 1
        }
      });
    } else {
      // No configuration found
      return NextResponse.json({
        success: true,
        data: null
      });
    }

  } catch (error: any) {
    console.error('Error loading cloud configuration:', error);
    
    // If table doesn't exist, return null (not configured yet)
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return NextResponse.json({
        success: true,
        data: null
      });
    }
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to load cloud configuration'
    }, { status: 500 });
  }
}
