import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function POST(request: NextRequest) {
  try {
    const { provider, email, password, folderPath } = await request.json();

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

    // Save configuration to database
    // First, check if a cloud config already exists
    const existing: any = await query(
      'SELECT id FROM cloud_backup_config WHERE provider = ? LIMIT 1',
      [provider]
    );

    if (existing && existing.length > 0) {
      // Update existing configuration
      await query(
        `UPDATE cloud_backup_config 
         SET email = ?, password = ?, folder_path = ?, is_active = 1, updated_at = NOW()
         WHERE provider = ?`,
        [email, password, folderPath || '/B2B_Backups', provider]
      );
    } else {
      // Insert new configuration
      await query(
        `INSERT INTO cloud_backup_config (provider, email, password, folder_path, is_active, created_at, updated_at)
         VALUES (?, ?, ?, ?, 1, NOW(), NOW())`,
        [provider, email, password, folderPath || '/B2B_Backups']
      );
    }

    return NextResponse.json({
      success: true,
      message: 'MEGA configuration saved successfully',
      data: {
        provider,
        email,
        folderPath: folderPath || '/B2B_Backups',
        isActive: true
      }
    });

  } catch (error: any) {
    console.error('Error saving cloud configuration:', error);
    
    // If table doesn't exist, provide helpful message
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return NextResponse.json({
        success: false,
        error: 'Cloud backup database table not configured. Please run the database migration first.'
      }, { status: 503 });
    }
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to save cloud configuration'
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const provider = 'mega'; // Only MEGA is supported currently

    // Delete configuration from database
    const result: any = await query(
      'DELETE FROM cloud_backup_config WHERE provider = ?',
      [provider]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({
        success: false,
        error: 'No MEGA configuration found to delete'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'MEGA configuration deleted successfully'
    });

  } catch (error: any) {
    console.error('Error deleting cloud configuration:', error);
    
    // If table doesn't exist, provide helpful message
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return NextResponse.json({
        success: false,
        error: 'Cloud backup database table not configured.'
      }, { status: 503 });
    }
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to delete cloud configuration'
    }, { status: 500 });
  }
}
