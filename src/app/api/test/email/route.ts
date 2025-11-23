import { NextRequest, NextResponse } from 'next/server';
import { sendDemoEmail, getApprovalEmailTemplate, getRejectionEmailTemplate } from '@/lib/demoEmailService';

export async function POST(request: NextRequest) {
  try {
    const { type, email, companyName, contactName, reason } = await request.json();

    if (!type || !email || !companyName || !contactName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    let emailTemplate;
    if (type === 'approval') {
      emailTemplate = getApprovalEmailTemplate(companyName, contactName);
    } else if (type === 'rejection') {
      emailTemplate = getRejectionEmailTemplate(companyName, contactName, reason);
    } else {
      return NextResponse.json(
        { error: 'Invalid email type. Must be "approval" or "rejection"' },
        { status: 400 }
      );
    }

    const emailSent = await sendDemoEmail({
      to: email,
      subject: emailTemplate.subject,
      html: emailTemplate.html
    });

    if (emailSent) {
      return NextResponse.json({
        success: true,
        message: `${type === 'approval' ? 'Congratulations' : 'Regret'} email sent successfully`,
        data: {
          to: email,
          subject: emailTemplate.subject,
          type: type
        }
      });
    } else {
      return NextResponse.json(
        { error: 'Failed to send email' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in test email API:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}