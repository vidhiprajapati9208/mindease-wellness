const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const User = require('../models/User');
const { COOKIE_NAME, requireAuth, requireRole } = require('../middleware/auth');
const {
  sendVerificationOtpEmail,
  sendPasswordResetEmail,
} = require('../utils/mailer');

const router = express.Router();

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const OTP_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes
const RESET_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes

const hashToken = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

const isProd = () => process.env.NODE_ENV === 'production';

const getCookieOptions = () => ({
  httpOnly: true,
  secure: isProd(),
  sameSite: isProd() ? 'none' : 'lax',
  maxAge: 24 * 60 * 60 * 1000,
  path: '/',
});

const getClearCookieOptions = () => ({
  httpOnly: true,
  secure: isProd(),
  sameSite: isProd() ? 'none' : 'lax',
  path: '/',
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login requests from this IP. Please try again in 15 minutes.' },
});

const emailActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please wait a few minutes before trying again.' },
});

// POST /api/auth/register — public patient signup only with 15-minute email OTP
router.post('/register', emailActionLimiter, async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing && existing.isVerified) {
      return res.status(400).json({ message: 'An account already exists with this email.' });
    }
    if (existing && existing.role !== 'patient') {
      return res.status(400).json({ message: 'An account already exists with this email.' });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = hashToken(otp);
    const otpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    let targetUser;
    let isNewRecord = false;

    if (existing) {
      existing.name = name.trim();
      existing.password = hashedPassword;
      existing.phone = phone ? String(phone).trim() : existing.phone;
      existing.role = 'patient';
      existing.verificationOtpHash = otpHash;
      existing.verificationOtpExpires = otpExpires;
      targetUser = await existing.save();
    } else {
      targetUser = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        phone: phone ? String(phone).trim() : '',
        role: 'patient',
        isVerified: false,
        isActive: true,
        inviteAccepted: true,
        verificationOtpHash: otpHash,
        verificationOtpExpires: otpExpires,
      });
      isNewRecord = true;
    }

    try {
      await sendVerificationOtpEmail({
        to: targetUser.email,
        name: targetUser.name,
        otp,
      });
    } catch (mailError) {
      if (isNewRecord) {
        await User.findByIdAndDelete(targetUser._id);
      }
      return res.status(502).json({
        message: `Could not send verification email: ${mailError.message}`,
      });
    }

    return res.status(201).json({
      message: 'Verification code sent to your email. Please verify within 15 minutes before logging in.',
      requiresVerification: true,
      email: targetUser.email,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Server error during registration.' });
  }
});

// POST /api/auth/verify-email — verify 6-digit OTP and sign in via httpOnly cookie
router.post('/verify-email', emailActionLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and verification code are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), role: 'patient' });
    if (!user) {
      return res.status(400).json({ message: 'Invalid verification code or email.' });
    }
    if (user.isVerified) {
      return res.status(400).json({ message: 'This email is already verified. Please sign in.' });
    }
    if (
      !user.verificationOtpHash ||
      !user.verificationOtpExpires ||
      user.verificationOtpExpires.getTime() < Date.now()
    ) {
      return res.status(400).json({ message: 'Verification code has expired. Please request a new code.' });
    }

    if (hashToken(otp.trim()) !== user.verificationOtpHash) {
      return res.status(400).json({ message: 'Invalid verification code.' });
    }

    user.isVerified = true;
    user.verificationOtpHash = null;
    user.verificationOtpExpires = null;
    await user.save();

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie(COOKIE_NAME, token, getCookieOptions());
    return res.json({
      message: 'Email verified successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Verify email error:', error);
    return res.status(500).json({ message: 'Server error verifying email.' });
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', emailActionLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), role: 'patient' });
    if (!user || user.isVerified) {
      return res.status(400).json({ message: 'Unable to resend verification code for this account.' });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    user.verificationOtpHash = hashToken(otp);
    user.verificationOtpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    await user.save();

    try {
      await sendVerificationOtpEmail({ to: user.email, name: user.name, otp });
    } catch (mailError) {
      return res.status(502).json({ message: `Failed to send verification email: ${mailError.message}` });
    }

    return res.json({ message: 'A new 6-digit verification code has been sent to your email.' });
  } catch (error) {
    console.error('Resend OTP error:', error);
    return res.status(500).json({ message: 'Server error resending verification code.' });
  }
});

// POST /api/auth/login — single endpoint, DB role check, portal check, 5-attempt lockout, httpOnly cookie
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password, portal } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !user.password) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    if (user.isLocked()) {
      return res.status(423).json({
        message: 'Account locked due to 5 failed login attempts. Please try again in 15 minutes or reset your password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
        await user.save();
        return res.status(423).json({
          message: 'Account locked for 15 minutes after 5 failed login attempts.',
        });
      }
      await user.save();
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // Enforce tab separation cleanly without leaking roles
    if (portal === 'patient' && user.role !== 'patient') {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    if (portal === 'staff' && !['doctor', 'staff', 'admin'].includes(user.role)) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated. Please contact an administrator.' });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Please verify your email address before logging in.',
        requiresVerification: user.role === 'patient',
        email: user.email,
      });
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error during login.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, getClearCookieOptions());
  return res.json({ message: 'Signed out successfully.' });
});

// POST /api/auth/accept-invite — invited doctor/staff sets own password within 24h
router.post('/accept-invite', emailActionLimiter, async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ message: 'Invitation token and password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const tokenHash = hashToken(token.trim());
    const user = await User.findOne({
      inviteTokenHash: tokenHash,
      inviteExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'This invitation link is invalid or has expired.' });
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(password, salt);
    user.isVerified = true;
    user.inviteAccepted = true;
    user.inviteTokenHash = null;
    user.inviteExpires = null;
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    return res.json({
      message: 'Password created successfully. Please sign in on the Clinic Staff / Doctor tab.',
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error('Accept invite error:', error);
    return res.status(500).json({ message: 'Server error activating account.' });
  }
});

// POST /api/auth/forgot-password — 30-minute reset link
router.post('/forgot-password', emailActionLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !user.isActive || !user.isVerified) {
      return res.json({
        message: 'If an active verified account exists for that email, a reset link has been sent.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = hashToken(rawToken);
    user.resetExpires = new Date(Date.now() + RESET_EXPIRY_MS);
    await user.save();

    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        token: rawToken,
      });
    } catch (mailError) {
      user.resetTokenHash = null;
      user.resetExpires = null;
      await user.save();
      return res.status(502).json({
        message: `Failed to send password reset email: ${mailError.message}`,
      });
    }

    return res.json({
      message: 'If an active verified account exists for that email, a reset link has been sent (valid for 30 minutes).',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ message: 'Server error initiating password reset.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', emailActionLimiter, async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ message: 'Reset token and new password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const user = await User.findOne({
      resetTokenHash: hashToken(token.trim()),
      resetExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Password reset link is invalid or has expired.' });
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(password, salt);
    user.resetTokenHash = null;
    user.resetExpires = null;
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    return res.json({ message: 'Password has been reset successfully. You may now sign in.' });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ message: 'Server error resetting password.' });
  }
});

// GET /api/auth/me & /api/auth/profile
const getProfileHandler = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      '-password -verificationOtpHash -inviteTokenHash -resetTokenHash'
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      isVerified: user.isVerified,
      isActive: user.isActive,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error retrieving profile.' });
  }
};

router.get('/me', requireAuth, getProfileHandler);
router.get('/profile', requireAuth, getProfileHandler);

// GET /api/auth/users (Admin only)
router.get('/users', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.find()
      .select('-password -verificationOtpHash -inviteTokenHash -resetTokenHash')
      .sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Server error retrieving users.' });
  }
});

module.exports = router;
