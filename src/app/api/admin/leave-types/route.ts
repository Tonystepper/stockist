import { NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET() {
  try {
    const leaveTypes = await query(
      'SELECT * FROM leave_types WHERE is_active = TRUE ORDER BY name ASC'
    );

    return NextResponse.json({
      success: true,
      data: leaveTypes
    });
  } catch (error) {
    console.error('Error fetching leave types:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leave types' },
      { status: 500 }
    );
  }
}
