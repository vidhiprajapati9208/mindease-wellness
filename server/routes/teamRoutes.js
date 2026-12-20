const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Therapist = require('../models/Therapist');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/,\s*(phd|psyd|lcsw|lmft|md).*$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'therapist';

// All /api/team routes are Admin-only (Staff cannot manage team or admins)
router.use(requireAuth, requireRole('admin'));

// GET /api/team — list doctors & staff alongside linked therapist profile
router.get('/', async (req, res) => {
  try {
    const teamUsers = await User.find({ role: { $in: ['doctor', 'staff', 'admin'] } })
      .select('-password')
      .sort({ createdAt: -1 });

    const therapists = await Therapist.find();
    const therapistByUserId = new Map(
      therapists.filter((t) => t.userId).map((t) => [t.userId.toString(), t])
    );

    const team = teamUsers.map((u) => {
      const profile = therapistByUserId.get(u._id.toString()) || null;
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        isActive: u.isActive,
        mustChangePassword: Boolean(u.mustChangePassword),
        createdAt: u.createdAt,
        therapistProfile: profile
          ? {
              id: profile._id,
              slug: profile.slug,
              specialization: profile.specialization,
              qualification: profile.qualification,
              experience: profile.experience,
              approved: profile.approved,
              isActive: profile.isActive,
            }
          : null,
      };
    });

    return res.json(team);
  } catch (error) {
    console.error('Fetch team error:', error);
    return res.status(500).json({ message: 'Failed to load clinic team.' });
  }
});

// POST /api/team/add — admin creates doctor or staff with temporary password (no email needed)
router.post('/add', async (req, res) => {
  try {
    const {
      name,
      email,
      role,
      temporaryPassword,
      specialization,
      qualification,
      experience,
      roleTitle,
    } = req.body;

    if (!name || !String(name).trim() || !email || !role || !temporaryPassword) {
      return res.status(400).json({
        message: 'Name, email, role, and temporary password are required.',
      });
    }
    if (!EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (!['doctor', 'staff'].includes(role)) {
      return res.status(400).json({ message: 'Added team role must be doctor or staff.' });
    }
    if (String(temporaryPassword).length < 8) {
      return res.status(400).json({
        message: 'Temporary password must be at least 8 characters long.',
      });
    }
    if (role === 'doctor' && (!specialization || !qualification || experience === undefined)) {
      return res.status(400).json({
        message: 'Doctors require specialization, qualification, and years of experience.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(String(temporaryPassword), salt);

    const newUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      isActive: true,
      mustChangePassword: true,
    });

    let newTherapist = null;
    if (role === 'doctor') {
      const baseSlug = slugify(name);
      const existingSlug = await Therapist.findOne({ slug: baseSlug });
      const uniqueSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

      newTherapist = await Therapist.create({
        userId: newUser._id,
        slug: uniqueSlug,
        name: String(name).trim(),
        email: normalizedEmail,
        specialization: String(specialization).trim(),
        qualification: String(qualification).trim(),
        roleTitle: roleTitle ? String(roleTitle).trim() : 'Clinical Therapist',
        experience: Number(experience) || 1,
        approved: false, // Admin must approve before appearing publicly or receiving bookings
        isActive: true,
      });
    }

    return res.status(201).json({
      message: `${newUser.name} (${newUser.role}) added. Share their temporary password privately—they will be asked to change it on first login.`,
      member: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isActive: newUser.isActive,
        mustChangePassword: newUser.mustChangePassword,
        therapistProfile: newTherapist
          ? {
              id: newTherapist._id,
              slug: newTherapist.slug,
              specialization: newTherapist.specialization,
              qualification: newTherapist.qualification,
              experience: newTherapist.experience,
              approved: newTherapist.approved,
              isActive: newTherapist.isActive,
            }
          : null,
      },
    });
  } catch (error) {
    console.error('Add team member error:', error);
    return res.status(500).json({ message: 'Failed to create team member.' });
  }
});

// PATCH /api/team/:userId/reset-password — admin assigns a new temporary password for a user
router.patch('/:userId/reset-password', async (req, res) => {
  try {
    const { temporaryPassword } = req.body;
    if (!temporaryPassword || String(temporaryPassword).length < 8) {
      return res.status(400).json({
        message: 'Temporary password must be at least 8 characters long.',
      });
    }

    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.role === 'admin' && user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Other admin passwords cannot be reset here.' });
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(String(temporaryPassword), salt);
    user.mustChangePassword = true;
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    return res.json({
      message: `Temporary password set for ${user.name} (${user.email}). They must change it on next login.`,
    });
  } catch (error) {
    console.error('Admin reset password error:', error);
    return res.status(500).json({ message: 'Failed to reset user password.' });
  }
});

// PATCH /api/team/:userId/status — activate or deactivate doctor/staff
router.patch('/:userId/status', async (req, res) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive boolean value is required.' });
    }

    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'Team member not found.' });
    }
    if (user.role === 'admin' || user._id.toString() === req.user.id) {
      return res.status(403).json({ message: 'Admin accounts cannot be deactivated here.' });
    }

    user.isActive = isActive;
    await user.save();

    if (user.role === 'doctor') {
      await Therapist.findOneAndUpdate({ userId: user._id }, { isActive });
    }

    return res.json({
      message: `${user.name} has been ${isActive ? 'activated' : 'deactivated'}.`,
      isActive: user.isActive,
    });
  } catch (error) {
    console.error('Team status update error:', error);
    return res.status(500).json({ message: 'Failed to update team member status.' });
  }
});

// PATCH /api/team/doctors/:therapistId/approval — approve or unapprove doctor
router.patch('/doctors/:therapistId/approval', async (req, res) => {
  try {
    const { approved } = req.body;
    if (typeof approved !== 'boolean') {
      return res.status(400).json({ message: 'approved boolean value is required.' });
    }

    const therapist = await Therapist.findById(req.params.therapistId);
    if (!therapist) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    therapist.approved = approved;
    await therapist.save();

    return res.json({
      message: `${therapist.name} has been ${approved ? 'approved for public listing and bookings' : 'unapproved'}.`,
      therapist,
    });
  } catch (error) {
    console.error('Doctor approval update error:', error);
    return res.status(500).json({ message: 'Failed to update doctor approval status.' });
  }
});

module.exports = router;
