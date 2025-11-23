import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

// GET - Fetch leave requests with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const salesRepId = searchParams.get('salesRepId');
    const status = searchParams.get('status');
    const leaveTypeId = searchParams.get('leaveTypeId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let sql = `
      SELECT 
        lr.*,
        lt.name as leave_type_name,
        lt.description as leave_type_description
      FROM leave_requests lr
      LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
      WHERE 1=1
    `;
    const params: any[] = [];

    // Apply filters
    if (salesRepId) {
      sql += ' AND lr.sales_rep_id = ?';
      params.push(salesRepId);
    }

    if (status) {
      sql += ' AND lr.status = ?';
      params.push(status);
    }

    if (leaveTypeId) {
      sql += ' AND lr.leave_type_id = ?';
      params.push(leaveTypeId);
    }

    if (startDate) {
      sql += ' AND lr.start_date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      sql += ' AND lr.end_date <= ?';
      params.push(endDate);
    }

    sql += ' ORDER BY lr.created_at DESC';

    const leaveRequests = await query(sql, params);

    return NextResponse.json({
      success: true,
      data: leaveRequests
    });

  } catch (error) {
    console.error('Error fetching leave requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leave requests' },
      { status: 500 }
    );
  }
}

// POST - Create new leave request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { salesRepId, leaveTypeId, startDate, endDate, reason } = body;

    // Validation
    if (!salesRepId || !leaveTypeId || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Sales rep ID, leave type, start date, and end date are required' },
        { status: 400 }
      );
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start > end) {
      return NextResponse.json(
        { error: 'Start date must be before or equal to end date' },
        { status: 400 }
      );
    }

    // Calculate total days
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Check for overlapping leave requests
    const existingRequests = await query(
      `SELECT id FROM leave_requests 
       WHERE sales_rep_id = ? 
       AND status NOT IN ('rejected', 'cancelled')
       AND (
         (start_date <= ? AND end_date >= ?) OR
         (start_date <= ? AND end_date >= ?) OR
         (start_date >= ? AND end_date <= ?)
       )`,
      [salesRepId, endDate, startDate, startDate, endDate, startDate, endDate]
    );

    if (existingRequests.length > 0) {
      return NextResponse.json(
        { error: 'You have overlapping leave requests for the selected dates' },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO leave_requests 
       (sales_rep_id, leave_type_id, start_date, end_date, days_count, reason, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [salesRepId, leaveTypeId, startDate, endDate, totalDays, reason || null]
    );

    const leaveRequest = await query(
      `SELECT lr.*, lt.name as leave_type_name
       FROM leave_requests lr
       LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
       WHERE lr.id = ?`,
      [(result as any).insertId]
    );

    return NextResponse.json({
      success: true,
      data: leaveRequest[0]
    });

  } catch (error) {
    console.error('Error creating leave request:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
