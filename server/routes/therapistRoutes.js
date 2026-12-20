const express = require('express');
const mongoose = require('mongoose');
const Therapist = require('../models/Therapist');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const PUBLIC_THERAPIST_FIELDS =
  'slug name qualification roleTitle specialization specialties experience languages sessionModes fee summary bio imageUrl registrationNumber availableDays availableSlots approved isActive createdAt';

// GET /api/therapists — Public endpoint returns ONLY safe fields for approved & active doctors
router.get('/', async (req, res) => {
  try {
    const { search, specialization } = req.query;
    const query = { approved: true, isActive: { $ne: false } };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
        { qualification: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
      ];
    }

    if (specialization && specialization !== 'all' && specialization !== 'All') {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { specialization: { $regex: specialization, $options: 'i' } },
          { roleTitle: { $regex: specialization, $options: 'i' } },
          { specialties: { $elemMatch: { $regex: specialization, $options: 'i' } } },
        ],
      });
    }

    const therapists = await Therapist.find(query)
      .select(PUBLIC_THERAPIST_FIELDS)
      .sort({ experience: -1 });
    return res.json(therapists);
  } catch (error) {
    console.error('Error fetching therapists:', error);
    return res.status(500).json({ message: 'Failed to fetch therapists.' });
  }
});

// GET /api/therapists/all — Staff & Admin view all doctors (approved and pending)
router.get('/all', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const therapists = await Therapist.find().sort({ createdAt: -1 });
    return res.json(therapists);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load full doctor list.' });
  }
});

// GET /api/therapists/me — Doctor retrieves their own profile & availability
router.get('/me', requireAuth, requireRole('doctor'), async (req, res) => {
  try {
    const therapist = await Therapist.findOne({ userId: req.user.id });
    if (!therapist) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }
    return res.json(therapist);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to retrieve doctor profile.' });
  }
});

// PUT /api/therapists/me — Doctor updates their own profile & availability (never approval flag)
router.put('/me', requireAuth, requireRole('doctor'), async (req, res) => {
  try {
    const therapist = await Therapist.findOne({ userId: req.user.id });
    if (!therapist) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const allowedFields = [
      'name',
      'qualification',
      'roleTitle',
      'specialization',
      'specialties',
      'experience',
      'languages',
      'sessionModes',
      'fee',
      'summary',
      'bio',
      'imageUrl',
      'registrationNumber',
      'availableDays',
      'availableSlots',
    ];

    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        therapist[key] = key === 'experience' ? Number(req.body[key]) || 0 : req.body[key];
      }
    }

    await therapist.save();
    return res.json({ message: 'Profile and availability updated successfully.', therapist });
  } catch (error) {
    console.error('Update doctor profile error:', error);
    return res.status(500).json({ message: 'Failed to update doctor profile.' });
  }
});

// GET /api/therapists/:idOrSlug — Public profile (approved & active only)
router.get('/:idOrSlug', async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug, approved: true, isActive: { $ne: false } }
      : { slug: idOrSlug.toLowerCase(), approved: true, isActive: { $ne: false } };

    const therapist = await Therapist.findOne(filter).select(PUBLIC_THERAPIST_FIELDS);
    if (!therapist) {
      return res.status(404).json({ message: 'Therapist not found.' });
    }
    return res.json(therapist);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving therapist.' });
  }
});

// PUT /api/therapists/:id (Admin only)
router.put('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const updated = await Therapist.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ message: 'Therapist not found.' });
    }
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update therapist.' });
  }
});

// DELETE /api/therapists/:id (Admin only)
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const deleted = await Therapist.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Therapist not found.' });
    }
    return res.json({ message: 'Therapist removed successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete therapist.' });
  }
});

module.exports = router;
