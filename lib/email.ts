import logger from './logger';

export interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/**
 * Send email using configured provider
 * In development, logs to console
 * In production, use SMTP or SendGrid
 */
export async function sendEmail(options: SendEmailOptions): Promise<void> {
  const { to, subject, text, html } = options;

  if (process.env.NODE_ENV === 'development') {
    logger.info(
      {
        to,
        subject,
        preview: text.substring(0, 100),
      },
      '📧 Email (dev mode - not sent)'
    );
    console.log('\n=== EMAIL (DEV MODE) ===');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Text: ${text}`);
    console.log('========================\n');
    return;
  }

  // In production, implement actual email sending
  // Example with nodemailer or SendGrid:
  /*
  if (process.env.SENDGRID_API_KEY) {
    // Use SendGrid
  } else if (process.env.EMAIL_SERVER_HOST) {
    // Use SMTP
  }
  */

  logger.warn({ to, subject }, 'Email sending not configured for production');
}

export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const verifyUrl = `${process.env.NEXTAUTH_URL}/auth/verify?token=${token}`;

  await sendEmail({
    to: email,
    subject: 'Verify your email',
    text: `Please verify your email by clicking this link: ${verifyUrl}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Verify your email</h2>
        <p>Thank you for registering! Please verify your email address by clicking the button below:</p>
        <a href="${verifyUrl}" style="display: inline-block; padding: 12px 24px; background: #0070f3; color: white; text-decoration: none; border-radius: 5px;">
          Verify Email
        </a>
        <p style="color: #666; margin-top: 20px;">
          Or copy and paste this link: <br>
          <code>${verifyUrl}</code>
        </p>
      </div>
    `,
  });
}

export async function send2FACode(email: string, code: string): Promise<void> {
  await sendEmail({
    to: email,
    subject: 'Your 2FA code',
    text: `Your verification code is: ${code}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Two-Factor Authentication</h2>
        <p>Your verification code is:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 20px; background: #f5f5f5; text-align: center;">
          ${code}
        </div>
        <p style="color: #666; margin-top: 20px;">
          This code will expire in 5 minutes.
        </p>
      </div>
    `,
  });
}
