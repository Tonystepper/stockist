import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function POST(request: NextRequest) {
  try {
    // Delete all backup logs that have cloud_uploaded = 1
    // This resets the cloud backup records
    const result: any = await query(
      `DELETE FROM backup_logs WHERE cloud_uploaded = 1`
    );

    return NextResponse.json({
      success: true,
      message: `Cleared ${result.affectedRows} cloud backup record(s)`,
      deletedCount: result.affectedRows
    });

  } catch (error: any) {
    console.error('Error clearing cloud backup records:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to clear cloud backup records'
    }, { status: 500 });
  }
}
