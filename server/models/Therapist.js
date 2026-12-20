const mongoose = require('mongoose');

const therapistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    unique: true,
    sparse: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  qualification: {
    type: String,
    default: '',
    trim: true,
  },
  roleTitle: {
    type: String,
    default: 'Clinical Therapist',
    trim: true,
  },
  specialization: {
    type: String,
    required: true,
    trim: true,
  },
  specialties: {
    type: [String],
    default: [],
  },
  experience: {
    type: Number,
    required: true,
    min: 0,
  },
  languages: {
    type: [String],
    default: ['English'],
  },
  sessionModes: {
    type: [String],
    default: ['Online', 'In-Person'],
  },
  fee: {
    type: String,
    default: '',
  },
  summary: {
    type: String,
    default: '',
  },
  bio: {
    type: String,
    default: '',
  },
  imageUrl: {
    type: String,
    default: '',
  },
  registrationNumber: {
    type: String,
    default: '',
  },
  availableDays: {
    type: [String],
    default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  },
  availableSlots: {
    type: [String],
    default: ['09:00 AM', '10:00 AM', '11:30 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:15 PM'],
  },
  approved: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Therapist', therapistSchema);
