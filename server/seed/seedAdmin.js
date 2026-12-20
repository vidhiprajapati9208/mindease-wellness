const dotenv = require('dotenv');
const path = require('path');
const dns = require('dns');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch {}

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const isStrongPassword = (password) => {
  return (
    typeof password === 'string' &&
    password.length >= 10 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
};

const seedAdmin = async () => {
  const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!MONGO_URI) {
    console.error('❌ FATAL: MONGO_URI is required.');
    process.exit(1);
  }
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('❌ FATAL: ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables.');
    process.exit(1);
  }
  if (!isStrongPassword(ADMIN_PASSWORD)) {
    console.error('❌ FATAL: ADMIN_PASSWORD must be at least 10 characters and include uppercase, lowercase, and a number.');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      existing.password = hashedPassword;
      existing.role = 'admin';
      existing.isVerified = true;
      existing.isActive = true;
      existing.inviteAccepted = true;
      existing.failedLoginAttempts = 0;
      existing.lockUntil = null;
      await existing.save();
      console.log(`✅ Updated existing admin account (${normalizedEmail}).`);
    } else {
      await User.create({
        name: 'Clinic Administrator',
        email: normalizedEmail,
        password: hashedPassword,
        role: 'admin',
        isVerified: true,
        isActive: true,
        inviteAccepted: true,
      });
      console.log(`✅ Created initial admin account (${normalizedEmail}).`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Admin seed error:', error.message);
    process.exit(1);
  }
};

seedAdmin();
