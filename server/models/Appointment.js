const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true,
  },
  therapistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Therapist',
    index: true,
  },
  patientName: {
    type: String,
    required: true,
    trim: true,
  },
  patientAge: {
    type: String,
    default: 'N/A',
  },
  patientEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  patientPhone: {
    type: String,
    required: true,
    trim: true,
  },
  therapistName: {
    type: String,
    required: true,
    trim: true,
  },
  therapistRole: {
    type: String,
    default: 'Provider',
  },
  date: {
    type: String,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
  issue: {
    type: String,
    default: '',
  },
  clinicalDetails: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    enum: ['In-Person', 'Online'],
    default: 'In-Person',
  },
  status: {
    type: String,
    enum: ['Upcoming', 'Confirmed', 'In Session', 'Completed', 'Cancelled'],
    default: 'Upcoming',
  },
  visitHistory: {
    type: String,
    default: 'New Patient',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

appointmentSchema.index({ therapistName: 1, date: 1, time: 1 });
appointmentSchema.index(
  { therapistId: 1, date: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: {
      therapistId: { $exists: true, $ne: null },
      status: { $ne: 'Cancelled' },
    },
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
