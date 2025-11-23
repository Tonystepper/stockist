import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

// PATCH - Update leave request (approve/reject)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const leaveRequestId = params.id;
    const body = await request.json();
    const { status, adminComments, reviewedBy } = body;

    console.log('📝 PATCH leave request:', { leaveRequestId, status, adminComments, reviewedBy });

    // Validation
    if (!status || !['approved', 'rejected'].includes(status)) {
      console.error('❌ Invalid status:', status);
      return NextResponse.json(
        { error: 'Valid status (approved/rejected) is required', receivedStatus: status },
        { status: 400 }
      );
    }

    // Update the leave request
    console.log('🔄 Updating leave request in database...');
    const updateResult = await query(
      `UPDATE leave_requests 
       SET status = ?, 
           rejection_reason = ?, 
           approved_by = ?, 
           approved_at = NOW(),
           updated_at = NOW()
       WHERE id = ?`,
      [status, adminComments || null, reviewedBy || null, leaveRequestId]
    );
    
    console.log('✅ Update result:', updateResult);

    // Fetch the updated request
    const updatedRequest = await query(
      `SELECT lr.*, lt.name as leave_type_name
       FROM leave_requests lr
       LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
       WHERE lr.id = ?`,
      [leaveRequestId]
    );

    if (updatedRequest.length === 0) {
      return NextResponse.json(
        { error: 'Leave request not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedRequest[0]
    });

  } catch (error) {
    console.error('Error updating leave request:', error);
    return NextResponse.json(
      { error: 'Failed to update leave request' },
      { status: 500 }
    );
  }
}

// GET - Get single leave request details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const leaveRequestId = params.id;

    const leaveRequest = await query(
      `SELECT 
        lr.*,
        lt.name as leave_type_name,
        lt.description as leave_type_description,
        lt.is_paid,
        rep.user_id,
        u.full_name as sales_rep_name,
        u.email as sales_rep_email,
        reg.name as region_name,
        approver.full_name as approver_name
       FROM leave_requests lr
       LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
       LEFT JOIN sales_reps rep ON lr.sales_rep_id = rep.id
       LEFT JOIN users u ON rep.user_id = u.id
       LEFT JOIN regions reg ON rep.region_id = reg.id
       LEFT JOIN users approver ON lr.approved_by = approver.id
       WHERE lr.id = ?`,
      [leaveRequestId]
    );

    if (leaveRequest.length === 0) {
      return NextResponse.json(
        { error: 'Leave request not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: leaveRequest[0]
    });

  } catch (error) {
    console.error('Error fetching leave request:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leave request details' },
      { status: 500 }
    );
  }
}
