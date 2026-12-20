const jwt = require('jsonwebtoken');
const User = require('../models/User');

const COOKIE_NAME = 'mindease_token';

const requireAuth = async (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please sign in.' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server authentication configuration error.' });
  }

  try {
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Session is no longer valid. Please sign in again.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact an administrator.' });
    }
    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email verification is required.' });
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired session. Please sign in again.' });
  }
};

const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden. You do not have permission for this action.' });
  }
  next();
};

const verifyToken = requireAuth;
const requireAdmin = requireRole('admin');

module.exports = {
  COOKIE_NAME,
  requireAuth,
  requireRole,
  verifyToken,
  requireAdmin,
};
