import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    data: [],
    message: 'API is working'
  });
}// POST - Approve or reject a distributor registration
export async function POST(request: NextRequest) {
  try {
    const { companyId, userId, action, reason } = await request.json();

    if (!companyId || !userId || !action) {
      return NextResponse.json(
        { error: 'Missing required fields: companyId, userId, action' },
        { status: 400 }
      );
    }

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Must be "approve" or "reject"' },
        { status: 400 }
      );
    }

    const isApproval = action === 'approve';
    const newStatus = isApproval ? 'approved' : 'rejected';

    // Update company approval status
    await update(
      'companies',
      {
        approval_status: newStatus,
        approved_at: new Date(),
        is_active: isApproval ? 1 : 0,
        ...(reason && !isApproval && { rejection_reason: reason })
      },
      'id = ?',
      [companyId]
    );

    // Update user active status if approved
    if (isApproval) {
      await update(
        'users',
        {
          is_active: 1,
          email_confirmed: 1
        },
        'id = ?',
        [userId]
      );
    }

    // Get user and company details for email
    const [userData] = await query(
      'SELECT email, full_name FROM users WHERE id = ?',
      [userId]
    );

    const [companyData] = await query(
      'SELECT business_name FROM companies WHERE id = ?',
      [companyId]
    );

    if (!userData || !companyData) {
      return NextResponse.json(
        { error: 'User or company not found' },
        { status: 404 }
      );
    }

    // Send email notification
    const contactName = userData.full_name || 'User';
    const companyName = companyData.business_name;

    try {
      const emailTemplate = isApproval 
        ? getApprovalEmailTemplate(companyName, contactName)
        : getRejectionEmailTemplate(companyName, contactName, reason);

      const emailSent = await sendEmail({
        to: userData.email,
        subject: emailTemplate.subject,
        html: emailTemplate.html
      });

      if (!emailSent) {
        console.error('Failed to send email notification');
      } else {
        console.log(`${isApproval ? 'Approval' : 'Rejection'} email sent to ${userData.email}`);
      }
    } catch (emailError) {
      console.error('Error sending email:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: `Application ${isApproval ? 'approved' : 'rejected'} successfully`,
      data: {
        companyId,
        userId,
        action,
        status: newStatus
      }
    });

  } catch (error) {
    console.error('Error in approval/rejection API:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}