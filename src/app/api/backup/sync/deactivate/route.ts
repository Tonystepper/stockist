import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function POST(request: NextRequest) {
  try {
    // Deactivate all sync clients
    await query(
      `UPDATE backup_clients SET is_active = 0, updated_at = NOW()`
    );

    return NextResponse.json({
      success: true,
      message: 'Local sync deactivated successfully'
    });

  } catch (error: any) {
    console.error('Error deactivating sync client:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to deactivate sync client'
    }, { status: 500 });
  }
}
