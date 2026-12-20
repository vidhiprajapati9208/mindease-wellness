const express = require('express');
const crypto = require('crypto');
const User = require('../models/User');
const Therapist = require('../models/Therapist');
const { requireAuth, requireRole } = require('../middleware/auth');
const { sendStaffInviteEmail } = require('../utils/mailer');

const router = express.Router();

const INVITE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours
const hashToken = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/,\s*(phd|psyd|lcsw|lmft|md).*$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'therapist';

// All /api/team endpoints are strictly Admin-only (Staff cannot manage team or admins)
router.use(requireAuth, requireRole('admin'));

// GET /api/team — list doctors & clinic staff alongside linked therapist profile
router.get('/', async (req, res) => {
  try {
    const teamUsers = await User.find({ role: { $in: ['doctor', 'staff', 'admin'] } })
      .select('-password -verificationOtpHash -inviteTokenHash -resetTokenHash')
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
        isVerified: u.isVerified,
        isActive: u.isActive,
        inviteAccepted: u.inviteAccepted,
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

// POST /api/team/invite — admin invites a doctor or staff member via real email (24h token)
router.post('/invite', async (req, res) => {
  try {
    const { name, email, role, specialization, qualification, experience, roleTitle } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ message: 'Name, email, and role are required.' });
    }
    if (!['doctor', 'staff'].includes(role)) {
      return res.status(400).json({ message: 'Invited member role must be doctor or staff.' });
    }
    if (role === 'doctor' && (!specialization || !qualification || experience === undefined)) {
      return res.status(400).json({
        message: 'Doctors require specialization, qualification, and years of experience.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const inviteTokenHash = hashToken(rawToken);
    const inviteExpires = new Date(Date.now() + INVITE_EXPIRY_MS);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      role,
      isVerified: false,
      isActive: true,
      inviteAccepted: false,
      inviteTokenHash,
      inviteExpires,
    });

    let newTherapist = null;
    if (role === 'doctor') {
      const baseSlug = slugify(name);
      const existingSlug = await Therapist.findOne({ slug: baseSlug });
      const uniqueSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

      newTherapist = await Therapist.create({
        userId: newUser._id,
        slug: uniqueSlug,
        name: name.trim(),
        email: normalizedEmail,
        specialization: specialization.trim(),
        qualification: qualification.trim(),
        roleTitle: roleTitle ? roleTitle.trim() : 'Clinical Therapist',
        experience: Number(experience) || 1,
        approved: false, // Admin must explicitly approve before appearing publicly or taking bookings
        isActive: true,
      });
    }

    try {
      await sendStaffInviteEmail({
        to: newUser.email,
        name: newUser.name,
        role: newUser.role,
        token: rawToken,
      });
    } catch (mailError) {
      if (newTherapist) await Therapist.findByIdAndDelete(newTherapist._id);
      await User.findByIdAndDelete(newUser._id);
      return res.status(502).json({
        message: `Invite cancelled because email delivery failed: ${mailError.message}`,
      });
    }

    return res.status(201).json({
      message: `Invitation email sent to ${newUser.email} (valid for 24 hours).`,
      member: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isVerified: newUser.isVerified,
        isActive: newUser.isActive,
        inviteAccepted: newUser.inviteAccepted,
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
    console.error('Invite team member error:', error);
    return res.status(500).json({ message: 'Failed to invite team member.' });
  }
});

// POST /api/team/:userId/resend-invite
router.post('/:userId/resend-invite', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user || !['doctor', 'staff'].includes(user.role)) {
      return res.status(404).json({ message: 'Invited team member not found.' });
    }
    if (user.inviteAccepted) {
      return res.status(400).json({ message: 'This user has already accepted their invitation.' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.inviteTokenHash = hashToken(rawToken);
    user.inviteExpires = new Date(Date.now() + INVITE_EXPIRY_MS);
    await user.save();

    try {
      await sendStaffInviteEmail({
        to: user.email,
        name: user.name,
        role: user.role,
        token: rawToken,
      });
    } catch (mailError) {
      return res.status(502).json({ message: `Failed to resend invite email: ${mailError.message}` });
    }

    return res.json({ message: `Invitation resent to ${user.email}.` });
  } catch (error) {
    console.error('Resend invite error:', error);
    return res.status(500).json({ message: 'Failed to resend invitation.' });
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
