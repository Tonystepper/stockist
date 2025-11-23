// Demo email service for testing - logs emails to console
// In production, replace this with actual email service

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendDemoEmail(options: EmailOptions): Promise<boolean> {
  try {
    console.log('\n📧 EMAIL NOTIFICATION SENT:');
    console.log('=================================');
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log('=================================');
    console.log('HTML Content Preview:');
    console.log(options.html.substring(0, 500) + '...');
    console.log('=================================\n');
    
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return true;
  } catch (error) {
    console.error('Demo email service error:', error);
    return false;
  }
}

// Email templates
export function getApprovalEmailTemplate(companyName: string, contactName: string): { subject: string; html: string } {
  return {
    subject: '🎉 Congratulations! Your Distributor Account has been Approved',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">🎉 Account Approved!</h1>
        </div>
        <div style="padding: 30px;">
          <div style="width: 80px; height: 80px; background: #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: white; font-size: 40px;">✓</div>
          <h2>Congratulations, ${contactName}!</h2>
          <p>We're excited to inform you that your distributor account for <strong>${companyName}</strong> has been successfully approved!</p>
          
          <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0;">
            <h3>What's Next?</h3>
            <ul>
              <li>Access your distributor dashboard</li>
              <li>Browse our comprehensive product catalog</li>
              <li>View wholesale pricing and place orders</li>
              <li>Manage your company profile and team members</li>
              <li>Track orders and view detailed reports</li>
            </ul>
          </div>

          <p>You can now log in to your account and start exploring our wholesale platform:</p>
          <div style="text-align: center; margin: 20px 0;">
            <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/login" style="display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Access Your Dashboard</a>
          </div>

          <p><strong>Account Details:</strong></p>
          <ul>
            <li><strong>Company:</strong> ${companyName}</li>
            <li><strong>Status:</strong> Active Distributor</li>
            <li><strong>Access Level:</strong> Full Platform Access</li>
          </ul>

          <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
          
          <p>Welcome aboard!</p>
          <p><strong>The Wholesale Distribution Team</strong></p>
        </div>
        <div style="background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; border-radius: 0 0 8px 8px;">
          <p>© 2025 Wholesale Distribution Platform. All rights reserved.</p>
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    `
  };
}

export function getRejectionEmailTemplate(companyName: string, contactName: string, reason?: string): { subject: string; html: string } {
  return {
    subject: 'Update on Your Distributor Account Application',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <div style="background: linear-gradient(135deg, #ef4444, #dc2626); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">Application Update</h1>
        </div>
        <div style="padding: 30px;">
          <div style="width: 80px; height: 80px; background: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: white; font-size: 40px;">!</div>
          <h2>Dear ${contactName},</h2>
          <p>Thank you for your interest in becoming a distributor with our wholesale platform.</p>
          
          <p>After careful review of your application for <strong>${companyName}</strong>, we regret to inform you that we are unable to approve your distributor account at this time.</p>

          ${reason ? `
          <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0;">
            <h3>Reason for Decision:</h3>
            <p>${reason}</p>
          </div>
          ` : ''}

          <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0;">
            <h3>Next Steps:</h3>
            <ul>
              <li>Review the feedback provided above</li>
              <li>Address any specific requirements mentioned</li>
              <li>You may reapply after addressing the noted concerns</li>
              <li>Contact our support team if you need clarification</li>
            </ul>
          </div>

          <p>We appreciate your understanding and encourage you to reach out if you have any questions about this decision or would like guidance on reapplying in the future.</p>

          <div style="text-align: center; margin: 20px 0;">
            <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/support" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Contact Support</a>
          </div>

          <p>Thank you for your interest in our platform.</p>
          <p><strong>The Wholesale Distribution Team</strong></p>
        </div>
        <div style="background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; border-radius: 0 0 8px 8px;">
          <p>© 2025 Wholesale Distribution Platform. All rights reserved.</p>
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    `
  };
}