const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Therapist = require('../models/Therapist');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const ALLOWED_STATUSES = ['Upcoming', 'In Session', 'Completed', 'Cancelled'];

// GET /api/appointments
// Admin: sees all (with optional ?email= and ?status=). Patient: sees only own appointments.
router.get('/', verifyToken, async (req, res) => {
  try {
    const { email, status } = req.query;
    const query = {};

    if (req.user.role === 'admin') {
      if (email) query.patientEmail = email.toLowerCase();
    } else {
      query.patientEmail = req.user.email.toLowerCase();
    }

    if (status) query.status = status;

    const appointments = await Appointment.find(query).sort({ createdAt: -1 });
    res.json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ message: 'Failed to retrieve appointments', error: error.message });
  }
});

// GET /api/appointments/stats (Admin only)
// Calculates dashboard counters (Patients Today, In Session, Waiting Room, Providers Active)
router.get('/stats', verifyToken, requireAdmin, async (req, res) => {
  try {
    const all = await Appointment.find();
    const providers = await Therapist.countDocuments();

    const inSessionCount = all.filter(a => a.status === 'In Session').length;
    const upcomingCount = all.filter(a => a.status === 'Upcoming').length;
    const completedCount = all.filter(a => a.status === 'Completed').length;
    const totalToday = all.length;

    res.json({
      patientsToday: totalToday || 0,
      inSession: inSessionCount || 0,
      waitingRoom: Math.max(0, upcomingCount - inSessionCount) || 0,
      providersActive: providers || 0,
      completed: completedCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Error calculating stats', error: error.message });
  }
});

// GET /api/appointments/weekly-schedule (Admin only)
// Returns schedule grouped by day of week for Fig 14.13 modal
router.get('/weekly-schedule', verifyToken, requireAdmin, async (req, res) => {
  try {
    const schedule = {
      Monday: [
        { time: '09:00 AM', patient: 'Sarah K.', doctor: 'Dr. Chen' },
        { time: '11:00 AM', patient: 'Michael R.', doctor: 'Dr. Johnson' }
      ],
      Tuesday: [
        { time: '10:30 AM', patient: 'Emily W.', doctor: 'S. Williams' },
        { time: '02:00 PM', patient: 'David L.', doctor: 'Dr. Chen' },
        { time: '04:15 PM', patient: 'Alex S.', doctor: 'Dr. Johnson' }
      ],
      Wednesday: [
        { time: '08:00 AM', patient: 'Chris P.', doctor: 'S. Williams' },
        { time: '01:00 PM', patient: 'Emma B.', doctor: 'Dr. Johnson' }
      ],
      Thursday: [
        { time: '09:30 AM', patient: 'Tom H.', doctor: 'Dr. Chen' },
        { time: '03:00 PM', patient: 'Lisa M.', doctor: 'Dr. Chen' },
        { time: '05:00 PM', patient: 'Sam E.', doctor: 'S. Williams' }
      ],
      Friday: [
        { time: '10:00 AM', patient: 'Nina V.', doctor: 'Dr. Johnson' },
        { time: '12:30 PM', patient: 'Robert C.', doctor: 'Dr. Chen' }
      ]
    };
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching schedule', error: error.message });
  }
});

// POST /api/appointments (Requires login; patient identity comes from verified token)
router.post('/', verifyToken, async (req, res) => {
  try {
    const {
      patientName,
      patientAge,
      patientEmail,
      patientPhone,
      therapistName,
      therapistRole,
      date,
      time,
      issue,
      clinicalDetails,
      type,
      status,
      visitHistory
    } = req.body;

    const isAdmin = req.user.role === 'admin';
    const resolvedPatientName = isAdmin && patientName ? patientName.trim() : req.user.name;
    const resolvedPatientEmail = isAdmin && patientEmail ? patientEmail.trim().toLowerCase() : req.user.email.toLowerCase();

    if (!resolvedPatientName || !resolvedPatientEmail || !patientPhone || !date || !time) {
      return res.status(400).json({ success: false, message: 'All booking fields are mandatory.' });
    }

    const assignedTherapist = therapistName || 'Unassigned Provider';

    // Atomic collision check for therapist on date & time
    if (assignedTherapist !== 'Unassigned Provider') {
      const existingSlot = await Appointment.findOne({
        therapistName: assignedTherapist,
        date,
        time,
        status: { $ne: 'Cancelled' }
      });

      if (existingSlot) {
        return res.status(409).json({
          success: false,
          message: `${assignedTherapist} is already booked for ${time} on ${date}. Please select another slot.`
        });
      }
    }

    const appointment = new Appointment({
      patientName: resolvedPatientName,
      patientAge: patientAge || 'N/A',
      patientEmail: resolvedPatientEmail,
      patientPhone,
      therapistName: assignedTherapist,
      therapistRole: therapistRole || 'Provider',
      date,
      time,
      issue: issue || '',
      clinicalDetails: clinicalDetails || issue || '',
      type: type || 'In-Person',
      status: isAdmin && ALLOWED_STATUSES.includes(status) ? status : 'Upcoming',
      visitHistory: visitHistory || 'New Patient'
    });

    await appointment.save();
    res.status(201).json({
      success: true,
      message: 'Appointment Confirmed Successfully',
      appointment,
      data: appointment
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ success: false, message: 'Failed to create appointment', error: error.message });
  }
});

// PATCH /api/appointments/:id/status
// Admin: any valid status. Patient: can only cancel their own appointment.
router.patch('/:id/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid appointment status.' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (req.user.role !== 'admin') {
      if (appointment.patientEmail !== req.user.email.toLowerCase()) {
        return res.status(403).json({ message: 'Forbidden. You can only manage your own appointments.' });
      }
      if (status !== 'Cancelled') {
        return res.status(403).json({ message: 'Forbidden. Patients can only cancel appointments.' });
      }
    }

    appointment.status = status;
    await appointment.save();
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
});

// DELETE /api/appointments/:id (Admin only)
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json({ message: 'Appointment cancelled/deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete appointment', error: error.message });
  }
});

module.exports = router;
