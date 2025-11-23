import nodemailer from 'nodemailer';

// Email configuration - In production, use environment variables
const transporter = nodemailer.createTransport({
  // For demo purposes, using Gmail SMTP
  // In production, use a service like SendGrid, AWS SES, or similar
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'Wholesale Distribution Platform <no-reply@wholesale.co.ke>',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]*>/g, '') // Strip HTML for text version
    });
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

// Email templates
export function getApprovalEmailTemplate(companyName: string, contactName: string): { subject: string; html: string } {
  return {
    subject: '🎉 Congratulations! Your Distributor Account has been Approved',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Approved</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .success-icon { width: 80px; height: 80px; background: #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: white; font-size: 40px; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
          .highlight { background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Account Approved!</h1>
          </div>
          <div class="content">
            <div class="success-icon">✓</div>
            <h2>Congratulations, ${contactName}!</h2>
            <p>We're excited to inform you that your distributor account for <strong>${companyName}</strong> has been successfully approved!</p>
            
            <div class="highlight">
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
            <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/login" class="button">Access Your Dashboard</a>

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
          <div class="footer">
            <p>© 2025 Wholesale Distribution Platform. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
}

export function getRejectionEmailTemplate(companyName: string, contactName: string, reason?: string): { subject: string; html: string } {
  return {
    subject: 'Update on Your Distributor Account Application',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Application Update</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #ef4444, #dc2626); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .info-icon { width: 80px; height: 80px; background: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: white; font-size: 40px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
          .highlight { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
          .next-steps { background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Application Update</h1>
          </div>
          <div class="content">
            <div class="info-icon">!</div>
            <h2>Dear ${contactName},</h2>
            <p>Thank you for your interest in becoming a distributor with our wholesale platform.</p>
            
            <p>After careful review of your application for <strong>${companyName}</strong>, we regret to inform you that we are unable to approve your distributor account at this time.</p>

            ${reason ? `
            <div class="highlight">
              <h3>Reason for Decision:</h3>
              <p>${reason}</p>
            </div>
            ` : ''}

            <div class="next-steps">
              <h3>Next Steps:</h3>
              <ul>
                <li>Review the feedback provided above</li>
                <li>Address any specific requirements mentioned</li>
                <li>You may reapply after addressing the noted concerns</li>
                <li>Contact our support team if you need clarification</li>
              </ul>
            </div>

            <p>We appreciate your understanding and encourage you to reach out if you have any questions about this decision or would like guidance on reapplying in the future.</p>

            <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/support" class="button">Contact Support</a>

            <p>Thank you for your interest in our platform.</p>
            <p><strong>The Wholesale Distribution Team</strong></p>
          </div>
          <div class="footer">
            <p>© 2025 Wholesale Distribution Platform. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
}