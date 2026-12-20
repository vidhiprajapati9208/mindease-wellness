const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    default: null,
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'staff', 'admin'],
    default: 'patient',
  },
  phone: {
    type: String,
    default: '',
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  inviteAccepted: {
    type: Boolean,
    default: false,
  },
  verificationOtpHash: {
    type: String,
    default: null,
  },
  verificationOtpExpires: {
    type: Date,
    default: null,
  },
  inviteTokenHash: {
    type: String,
    default: null,
  },
  inviteExpires: {
    type: Date,
    default: null,
  },
  resetTokenHash: {
    type: String,
    default: null,
  },
  resetExpires: {
    type: Date,
    default: null,
  },
  failedLoginAttempts: {
    type: Number,
    default: 0,
  },
  lockUntil: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.methods.isLocked = function () {
  return Boolean(this.lockUntil && this.lockUntil.getTime() > Date.now());
};

module.exports = mongoose.model('User', userSchema);
