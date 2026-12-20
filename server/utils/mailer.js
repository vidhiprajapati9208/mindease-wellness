const nodemailer = require('nodemailer');

const getEmailConfig = () => {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, EMAIL_FROM, CLIENT_URL } = process.env;
  const missing = [];
  if (!EMAIL_HOST) missing.push('EMAIL_HOST');
  if (!EMAIL_PORT) missing.push('EMAIL_PORT');
  if (!EMAIL_USER) missing.push('EMAIL_USER');
  if (!EMAIL_PASS) missing.push('EMAIL_PASS');
  if (!EMAIL_FROM) missing.push('EMAIL_FROM');

  if (missing.length > 0) {
    throw new Error(`Email service not configured. Missing environment variables: ${missing.join(', ')}`);
  }

  return {
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT),
    user: EMAIL_USER,
    pass: EMAIL_PASS,
    from: EMAIL_FROM,
    clientUrl: (CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  };
};

const sendEmail = async ({ to, subject, html, text }) => {
  const cfg = getEmailConfig();

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: cfg.from,
      to,
      subject,
      text,
      html,
    });
    return info;
  } catch (error) {
    console.error(`❌ Failed to send email to ${to} (${subject}):`, error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

const sendVerificationOtpEmail = async ({ to, name, otp }) => {
  const subject = 'Verify your MindEase Wellness account';
  const text = `Hello ${name},\n\nYour MindEase verification code is: ${otp}\n\nThis code expires in 15 minutes. If you did not create an account, you can ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 24px; border: 1px solid #f0dbd7; border-radius: 16px; background: #fdf9f7; color: #2d1a26;">
      <h2 style="color: #8f2940; margin-top: 0;">Verify your email address</h2>
      <p>Hello ${name},</p>
      <p>Welcome to <strong>MindEase Wellness Sanctuary</strong>. Enter the 6-digit verification code below to activate your patient account:</p>
      <div style="margin: 24px 0; padding: 16px; text-align: center; background: #faecea; border-radius: 12px; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #8f2940;">
        ${otp}
      </div>
      <p style="font-size: 13px; color: #5c434d;">This verification code expires in <strong>15 minutes</strong>.</p>
    </div>
  `;
  return sendEmail({ to, subject, text, html });
};

const sendStaffInviteEmail = async ({ to, name, role, token }) => {
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const inviteLink = `${clientUrl}/accept-invite?token=${encodeURIComponent(token)}`;
  const roleLabel = role === 'doctor' ? 'Clinical Therapist / Doctor' : 'Clinic Staff';
  const subject = 'You are invited to join MindEase Wellness Sanctuary';
  const text = `Hello ${name},\n\nYou have been invited to join MindEase Wellness Sanctuary as ${roleLabel}.\n\nSet your password and activate your account here (expires in 24 hours):\n${inviteLink}\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 24px; border: 1px solid #f0dbd7; border-radius: 16px; background: #fdf9f7; color: #2d1a26;">
      <h2 style="color: #8f2940; margin-top: 0;">Welcome to the MindEase Team</h2>
      <p>Hello ${name},</p>
      <p>An administrator has invited you to join <strong>MindEase Wellness Sanctuary</strong> as a <strong>${roleLabel}</strong>.</p>
      <p style="margin: 24px 0;">
        <a href="${inviteLink}" style="display: inline-block; padding: 12px 24px; background: #a83850; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: bold;">
          Set Password &amp; Activate Account
        </a>
      </p>
      <p style="font-size: 13px; color: #5c434d;">Or copy this link: ${inviteLink}</p>
      <p style="font-size: 13px; color: #5c434d;">This invitation expires in <strong>24 hours</strong>.</p>
    </div>
  `;
  return sendEmail({ to, subject, text, html });
};

const sendPasswordResetEmail = async ({ to, name, token }) => {
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const resetLink = `${clientUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const subject = 'Reset your MindEase Wellness password';
  const text = `Hello ${name},\n\nWe received a request to reset your MindEase password. Open the link below within 30 minutes:\n${resetLink}\n\nIf you did not request this, please ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 24px; border: 1px solid #f0dbd7; border-radius: 16px; background: #fdf9f7; color: #2d1a26;">
      <h2 style="color: #8f2940; margin-top: 0;">Reset Your Password</h2>
      <p>Hello ${name},</p>
      <p>Click the button below to choose a new password for your MindEase account:</p>
      <p style="margin: 24px 0;">
        <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background: #a83850; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: bold;">
          Reset Password
        </a>
      </p>
      <p style="font-size: 13px; color: #5c434d;">Or copy this link: ${resetLink}</p>
      <p style="font-size: 13px; color: #5c434d;">This reset link expires in <strong>30 minutes</strong>.</p>
    </div>
  `;
  return sendEmail({ to, subject, text, html });
};

const sendBookingConfirmationEmail = async ({
  to,
  patientName,
  therapistName,
  date,
  time,
  type,
  status,
}) => {
  const subject = `MindEase Appointment ${status === 'Confirmed' ? 'Confirmed' : 'Scheduled'}: ${therapistName}`;
  const text = `Hello ${patientName},\n\nYour therapy session details:\n- Therapist: ${therapistName}\n- Date: ${date}\n- Time: ${time}\n- Format: ${type}\n- Status: ${status}\n\nWarm regards,\nMindEase Wellness Sanctuary`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 24px; border: 1px solid #f0dbd7; border-radius: 16px; background: #fdf9f7; color: #2d1a26;">
      <h2 style="color: #8f2940; margin-top: 0;">Appointment ${status === 'Confirmed' ? 'Confirmed' : 'Scheduled'}</h2>
      <p>Hello ${patientName},</p>
      <p>Your MindEase Wellness Sanctuary session is recorded with the following details:</p>
      <ul style="background: #faecea; padding: 16px 24px; border-radius: 12px; list-style: none;">
        <li><strong>Clinician:</strong> ${therapistName}</li>
        <li><strong>Date:</strong> ${date}</li>
        <li><strong>Time:</strong> ${time}</li>
        <li><strong>Session Format:</strong> ${type}</li>
        <li><strong>Status:</strong> ${status}</li>
      </ul>
      <p style="font-size: 13px; color: #5c434d;">You can manage your sessions anytime from your MindEase Patient Dashboard.</p>
    </div>
  `;
  return sendEmail({ to, subject, text, html });
};

module.exports = {
  sendEmail,
  sendVerificationOtpEmail,
  sendStaffInviteEmail,
  sendPasswordResetEmail,
  sendBookingConfirmationEmail,
};
