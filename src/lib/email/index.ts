import nodemailer from 'nodemailer';
import { createClient } from '@/lib/supabase/server';

// Email configuration
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

const FROM_EMAIL = process.env.SMTP_FROM || 'TalentHub <noreply@talenthub.com>';

// Types
interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    recipientId?: string;
    templateName?: string;
}

// =============================================================================
// CORE EMAIL FUNCTION
// =============================================================================

export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; error?: string }> {
    try {
        // Check if SMTP is configured
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.warn('SMTP not configured, skipping email send');
            return { success: true }; // Return success but don't actually send
        }

        await transporter.sendMail({
            from: FROM_EMAIL,
            to: options.to,
            subject: options.subject,
            html: options.html,
        });

        // Log email to database
        try {
            const supabase = await createClient();
            await supabase.from('email_logs').insert({
                recipient_email: options.to,
                recipient_id: options.recipientId,
                template_name: options.templateName || 'custom',
                subject: options.subject,
                status: 'sent',
                sent_at: new Date().toISOString(),
            });
        } catch (logError) {
            console.error('Failed to log email:', logError);
        }

        return { success: true };
    } catch (error) {
        console.error('Email send error:', error);

        // Log failed email
        try {
            const supabase = await createClient();
            await supabase.from('email_logs').insert({
                recipient_email: options.to,
                recipient_id: options.recipientId,
                template_name: options.templateName || 'custom',
                subject: options.subject,
                status: 'failed',
                error_message: error instanceof Error ? error.message : 'Unknown error',
            });
        } catch (logError) {
            console.error('Failed to log email error:', logError);
        }

        return { success: false, error: error instanceof Error ? error.message : 'Email send failed' };
    }
}

// =============================================================================
// EMAIL TEMPLATES
// =============================================================================

const baseTemplate = (content: string) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TalentHub</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
                            <h1 style="margin: 0; color: white; font-size: 24px; font-weight: bold;">TalentHub</h1>
                        </td>
                    </tr>
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px 30px;">
                            ${content}
                        </td>
                    </tr>
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                            <p style="margin: 0; color: #64748b; font-size: 12px;">
                                © ${new Date().getFullYear()} TalentHub. All rights reserved.
                            </p>
                            <p style="margin: 8px 0 0; color: #94a3b8; font-size: 11px;">
                                This email was sent from TalentHub platform.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
`;

// =============================================================================
// VERIFICATION EMAILS
// =============================================================================

export async function sendVerificationApprovedEmail(
    recipientEmail: string,
    recipientName: string,
    recipientId?: string
) {
    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 60px; height: 60px; background: #dcfce7; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 30px;">✅</span>
            </div>
            <h2 style="margin: 0 0 10px; color: #1e293b; font-size: 24px;">Profile Verified!</h2>
        </div>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Hi ${recipientName},
        </p>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Great news! Your TalentHub profile has been <strong style="color: #16a34a;">verified</strong> by our HR team.
        </p>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 30px;">
            You can now:
        </p>
        <ul style="color: #475569; line-height: 2; margin: 0 0 30px; padding-left: 20px;">
            <li>Apply to all job listings</li>
            <li>Get recommended to top employers</li>
            <li>Receive interview invitations</li>
        </ul>
        <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/seeker/jobs" style="display: inline-block; background: linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%); color: white; text-decoration: none; padding: 14px 30px; border-radius: 10px; font-weight: 600;">
                Browse Jobs
            </a>
        </div>
    `;

    return sendEmail({
        to: recipientEmail,
        subject: '✅ Your TalentHub Profile is Verified!',
        html: baseTemplate(content),
        recipientId,
        templateName: 'verification-approved',
    });
}

export async function sendVerificationRejectedEmail(
    recipientEmail: string,
    recipientName: string,
    reason?: string,
    recipientId?: string
) {
    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 60px; height: 60px; background: #fef2f2; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 30px;">📋</span>
            </div>
            <h2 style="margin: 0 0 10px; color: #1e293b; font-size: 24px;">Profile Update Required</h2>
        </div>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Hi ${recipientName},
        </p>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Our HR team has reviewed your profile and found some areas that need attention before verification.
        </p>
        ${reason ? `
            <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px 20px; margin: 0 0 20px; border-radius: 0 8px 8px 0;">
                <p style="margin: 0; color: #991b1b; font-weight: 600;">Feedback:</p>
                <p style="margin: 8px 0 0; color: #7f1d1d;">${reason}</p>
            </div>
        ` : ''}
        <p style="color: #475569; line-height: 1.6; margin: 0 0 30px;">
            Please update your profile and resubmit for verification.
        </p>
        <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/seeker" style="display: inline-block; background: linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%); color: white; text-decoration: none; padding: 14px 30px; border-radius: 10px; font-weight: 600;">
                Update Profile
            </a>
        </div>
    `;

    return sendEmail({
        to: recipientEmail,
        subject: '📋 Profile Update Required - TalentHub',
        html: baseTemplate(content),
        recipientId,
        templateName: 'verification-rejected',
    });
}

// =============================================================================
// INTERVIEW EMAILS
// =============================================================================

export async function sendInterviewScheduledEmail(
    recipientEmail: string,
    recipientName: string,
    interviewDetails: {
        jobTitle: string;
        companyName: string;
        scheduledAt: Date;
        duration: number;
        meetingLink?: string;
    },
    recipientId?: string
) {
    const formattedDate = interviewDetails.scheduledAt.toLocaleDateString('en-GB', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
    const formattedTime = interviewDetails.scheduledAt.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
    });

    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 60px; height: 60px; background: #dbeafe; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 30px;">📅</span>
            </div>
            <h2 style="margin: 0 0 10px; color: #1e293b; font-size: 24px;">Interview Scheduled!</h2>
        </div>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Hi ${recipientName},
        </p>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Your interview has been scheduled for the <strong>${interviewDetails.jobTitle}</strong> position at <strong>${interviewDetails.companyName}</strong>.
        </p>
        <div style="background: #f8fafc; border-radius: 12px; padding: 20px; margin: 0 0 30px;">
            <table width="100%" cellpadding="8" cellspacing="0">
                <tr>
                    <td style="color: #64748b; font-size: 14px;">📅 Date</td>
                    <td style="color: #1e293b; font-weight: 600; text-align: right;">${formattedDate}</td>
                </tr>
                <tr>
                    <td style="color: #64748b; font-size: 14px;">🕐 Time</td>
                    <td style="color: #1e293b; font-weight: 600; text-align: right;">${formattedTime}</td>
                </tr>
                <tr>
                    <td style="color: #64748b; font-size: 14px;">⏱️ Duration</td>
                    <td style="color: #1e293b; font-weight: 600; text-align: right;">${interviewDetails.duration} minutes</td>
                </tr>
            </table>
        </div>
        ${interviewDetails.meetingLink ? `
            <div style="text-align: center; margin-bottom: 20px;">
                <a href="${interviewDetails.meetingLink}" style="display: inline-block; background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); color: white; text-decoration: none; padding: 14px 30px; border-radius: 10px; font-weight: 600;">
                    🎥 Join Meeting
                </a>
            </div>
        ` : ''}
        <p style="color: #64748b; font-size: 13px; text-align: center;">
            Good luck! We're rooting for you. 🍀
        </p>
    `;

    return sendEmail({
        to: recipientEmail,
        subject: `📅 Interview Scheduled: ${interviewDetails.jobTitle} at ${interviewDetails.companyName}`,
        html: baseTemplate(content),
        recipientId,
        templateName: 'interview-scheduled',
    });
}

// =============================================================================
// JOB MATCH RECOMMENDATION
// =============================================================================

export async function sendJobMatchEmail(
    recipientEmail: string,
    recipientName: string,
    matchDetails: {
        jobTitle: string;
        companyName: string;
        matchScore: number;
        location?: string;
        salaryRange?: string;
    },
    recipientId?: string
) {
    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 60px; height: 60px; background: #ecfdf5; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 30px;">🎯</span>
            </div>
            <h2 style="margin: 0 0 10px; color: #1e293b; font-size: 24px;">New Job Match!</h2>
        </div>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Hi ${recipientName},
        </p>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            We found a job that matches ${matchDetails.matchScore}% of your skills!
        </p>
        <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border-radius: 12px; padding: 20px; margin: 0 0 30px;">
            <h3 style="margin: 0 0 10px; color: #0369a1; font-size: 18px;">${matchDetails.jobTitle}</h3>
            <p style="margin: 0 0 10px; color: #0c4a6e; font-weight: 600;">${matchDetails.companyName}</p>
            ${matchDetails.location ? `<p style="margin: 0 0 5px; color: #64748b; font-size: 14px;">📍 ${matchDetails.location}</p>` : ''}
            ${matchDetails.salaryRange ? `<p style="margin: 0; color: #64748b; font-size: 14px;">💰 ${matchDetails.salaryRange}</p>` : ''}
            <div style="margin-top: 15px; text-align: center;">
                <span style="display: inline-block; background: #22c55e; color: white; padding: 8px 16px; border-radius: 20px; font-weight: bold; font-size: 14px;">
                    ${matchDetails.matchScore}% Match
                </span>
            </div>
        </div>
        <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/seeker/jobs" style="display: inline-block; background: linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%); color: white; text-decoration: none; padding: 14px 30px; border-radius: 10px; font-weight: 600;">
                View Job
            </a>
        </div>
    `;

    return sendEmail({
        to: recipientEmail,
        subject: `🎯 ${matchDetails.matchScore}% Match: ${matchDetails.jobTitle} at ${matchDetails.companyName}`,
        html: baseTemplate(content),
        recipientId,
        templateName: 'job-match',
    });
}

// =============================================================================
// PAYMENT CONFIRMATION
// =============================================================================

export async function sendPaymentConfirmationEmail(
    recipientEmail: string,
    recipientName: string,
    paymentDetails: {
        amount: number;
        currency?: string;
        type: string;
        transactionId?: string;
    },
    recipientId?: string
) {
    const currency = paymentDetails.currency || 'INR';
    const currencySymbol = currency === 'INR' ? '₹' : '$';

    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 60px; height: 60px; background: #dcfce7; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 30px;">💳</span>
            </div>
            <h2 style="margin: 0 0 10px; color: #1e293b; font-size: 24px;">Payment Successful!</h2>
        </div>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Hi ${recipientName},
        </p>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Your payment has been successfully processed.
        </p>
        <div style="background: #f8fafc; border-radius: 12px; padding: 20px; margin: 0 0 30px;">
            <table width="100%" cellpadding="8" cellspacing="0">
                <tr>
                    <td style="color: #64748b; font-size: 14px;">Amount</td>
                    <td style="color: #1e293b; font-weight: 600; text-align: right; font-size: 20px;">${currencySymbol}${paymentDetails.amount.toLocaleString()}</td>
                </tr>
                <tr>
                    <td style="color: #64748b; font-size: 14px;">Type</td>
                    <td style="color: #1e293b; text-align: right;">${paymentDetails.type}</td>
                </tr>
                ${paymentDetails.transactionId ? `
                <tr>
                    <td style="color: #64748b; font-size: 14px;">Transaction ID</td>
                    <td style="color: #64748b; font-family: monospace; text-align: right; font-size: 12px;">${paymentDetails.transactionId}</td>
                </tr>
                ` : ''}
                <tr>
                    <td style="color: #64748b; font-size: 14px;">Date</td>
                    <td style="color: #1e293b; text-align: right;">${new Date().toLocaleDateString('en-GB')}</td>
                </tr>
            </table>
        </div>
        <p style="color: #64748b; font-size: 13px; text-align: center;">
            Thank you for your payment!
        </p>
    `;

    return sendEmail({
        to: recipientEmail,
        subject: `💳 Payment Confirmed - ${currencySymbol}${paymentDetails.amount.toLocaleString()}`,
        html: baseTemplate(content),
        recipientId,
        templateName: 'payment-confirmation',
    });
}

// =============================================================================
// WELCOME EMAIL
// =============================================================================

export async function sendWelcomeEmail(
    recipientEmail: string,
    recipientName: string,
    recipientId?: string
) {
    const content = `
        <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 60px; height: 60px; background: #dbeafe; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 30px;">👋</span>
            </div>
            <h2 style="margin: 0 0 10px; color: #1e293b; font-size: 24px;">Welcome to TalentHub!</h2>
        </div>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Hi ${recipientName},
        </p>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 20px;">
            Thank you for joining TalentHub! We're excited to help you on your career journey.
        </p>
        <p style="color: #475569; line-height: 1.6; margin: 0 0 30px;">
            Here's what you can do next:
        </p>
        <ol style="color: #475569; line-height: 2; margin: 0 0 30px; padding-left: 20px;">
            <li><strong>Complete your profile</strong> - Add your skills, experience, and education</li>
            <li><strong>Get verified</strong> - Our HR team will review your profile</li>
            <li><strong>Start applying</strong> - Browse and apply to matching jobs</li>
        </ol>
        <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/seeker" style="display: inline-block; background: linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%); color: white; text-decoration: none; padding: 14px 30px; border-radius: 10px; font-weight: 600;">
                Complete Profile
            </a>
        </div>
    `;

    return sendEmail({
        to: recipientEmail,
        subject: '👋 Welcome to TalentHub!',
        html: baseTemplate(content),
        recipientId,
        templateName: 'welcome',
    });
}
