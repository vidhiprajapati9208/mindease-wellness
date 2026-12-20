const express = require('express');
const Appointment = require('../models/Appointment');
const Therapist = require('../models/Therapist');
const User = require('../models/User');
const { requireAuth, requireRole } = require('../middleware/auth');
const { sendBookingConfirmationEmail } = require('../utils/mailer');

const router = express.Router();

const ALLOWED_STATUSES = ['Upcoming', 'Confirmed', 'In Session', 'Completed', 'Cancelled'];

// GET /api/appointments — ownership enforced by role
router.get('/', requireAuth, async (req, res) => {
  try {
    const { email, status } = req.query;
    let query = {};

    if (req.user.role === 'patient') {
      query = {
        $or: [
          { patientId: req.user.id },
          { patientEmail: req.user.email.toLowerCase() },
        ],
      };
    } else if (req.user.role === 'doctor') {
      const doctorProfile = await Therapist.findOne({ userId: req.user.id });
      if (!doctorProfile) {
        return res.json([]);
      }
      query = { therapistId: doctorProfile._id };
    } else if (req.user.role === 'staff' || req.user.role === 'admin') {
      if (email) query.patientEmail = email.trim().toLowerCase();
    } else {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    if (status) query.status = status;

    const appointments = await Appointment.find(query).sort({ date: 1, time: 1, createdAt: -1 });
    return res.json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return res.status(500).json({ message: 'Failed to retrieve appointments.' });
  }
});

// GET /api/appointments/booked-slots — authenticated check to prevent double booking in UI
router.get('/booked-slots', requireAuth, async (req, res) => {
  try {
    const { therapistId, date } = req.query;
    if (!therapistId || !date) {
      return res.status(400).json({ message: 'therapistId and date are required.' });
    }
    const existing = await Appointment.find({
      therapistId,
      date,
      status: { $ne: 'Cancelled' },
    }).select('time');
    return res.json(existing.map((a) => a.time));
  } catch (error) {
    return res.status(500).json({ message: 'Failed to inspect slot availability.' });
  }
});

// GET /api/appointments/stats — Doctor (own stats), Staff & Admin (clinic stats)
router.get('/stats', requireAuth, requireRole('doctor', 'staff', 'admin'), async (req, res) => {
  try {
    const filter = {};
    let providersCount = 0;

    if (req.user.role === 'doctor') {
      const doctorProfile = await Therapist.findOne({ userId: req.user.id });
      if (!doctorProfile) {
        return res.json({
          totalAppointments: 0,
          upcoming: 0,
          confirmed: 0,
          completed: 0,
          providersActive: 0,
        });
      }
      filter.therapistId = doctorProfile._id;
      providersCount = doctorProfile.approved ? 1 : 0;
    } else {
      providersCount = await Therapist.countDocuments({ approved: true, isActive: true });
    }

    const appointments = await Appointment.find(filter);
    const upcomingCount = appointments.filter((a) => a.status === 'Upcoming').length;
    const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;
    const inSessionCount = appointments.filter((a) => a.status === 'In Session').length;
    const completedCount = appointments.filter((a) => a.status === 'Completed').length;

    const result = {
      patientsToday: appointments.filter((a) => a.status !== 'Cancelled').length,
      totalAppointments: appointments.length,
      upcoming: upcomingCount,
      confirmed: confirmedCount,
      inSession: inSessionCount,
      waitingRoom: upcomingCount + confirmedCount,
      providersActive: providersCount,
      completed: completedCount,
    };

    if (req.user.role === 'admin') {
      result.totalPatients = await User.countDocuments({ role: 'patient', isVerified: true });
      result.totalTeam = await User.countDocuments({ role: { $in: ['doctor', 'staff'] } });
      result.pendingDoctorApprovals = await Therapist.countDocuments({ approved: false });
    }

    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: 'Error calculating dashboard stats.' });
  }
});

// POST /api/appointments — Patient books for self; Staff/Admin can book for a patient
router.post('/', requireAuth, requireRole('patient', 'staff', 'admin'), async (req, res) => {
  try {
    const {
      therapistId,
      patientName,
      patientEmail,
      patientPhone,
      patientAge,
      date,
      time,
      issue,
      clinicalDetails,
      type,
    } = req.body;

    if (!therapistId || !patientPhone || !date || !time) {
      return res.status(400).json({
        message: 'Therapist, phone number, date, and time slot are required.',
      });
    }

    const therapist = await Therapist.findById(therapistId);
    if (!therapist || !therapist.approved || !therapist.isActive) {
      return res.status(400).json({
        message: 'Selected doctor is not approved or not currently available for bookings.',
      });
    }

    const isClinicRole = req.user.role === 'staff' || req.user.role === 'admin';
    let resolvedPatientId = isClinicRole ? null : req.user.id;
    const resolvedPatientName =
      isClinicRole && patientName ? patientName.trim() : req.user.name;
    const resolvedPatientEmail =
      isClinicRole && patientEmail ? patientEmail.trim().toLowerCase() : req.user.email.toLowerCase();

    if (!resolvedPatientName || !resolvedPatientEmail) {
      return res.status(400).json({ message: 'Patient name and email are required.' });
    }

    if (isClinicRole && !resolvedPatientId) {
      const matchedPatient = await User.findOne({ email: resolvedPatientEmail });
      if (matchedPatient) resolvedPatientId = matchedPatient._id;
    }

    const collision = await Appointment.findOne({
      therapistId: therapist._id,
      date,
      time,
      status: { $ne: 'Cancelled' },
    });

    if (collision) {
      return res.status(409).json({
        message: `${therapist.name} is already booked on ${date} at ${time}. Please pick another time slot.`,
      });
    }

    const appointment = await Appointment.create({
      patientId: resolvedPatientId,
      therapistId: therapist._id,
      patientName: resolvedPatientName,
      patientAge: patientAge || 'N/A',
      patientEmail: resolvedPatientEmail,
      patientPhone: patientPhone.trim(),
      therapistName: therapist.name,
      therapistRole: therapist.roleTitle || therapist.specialization,
      date,
      time,
      issue: issue || '',
      clinicalDetails: clinicalDetails || issue || '',
      type: type === 'Online' ? 'Online' : 'In-Person',
      status: 'Upcoming',
      visitHistory: 'New Session',
    });

    try {
      await sendBookingConfirmationEmail({
        to: appointment.patientEmail,
        patientName: appointment.patientName,
        therapistName: appointment.therapistName,
        date: appointment.date,
        time: appointment.time,
        type: appointment.type,
        status: appointment.status,
      });
    } catch (mailError) {
      return res.status(502).json({
        message: `Booking saved, but confirmation email failed to send: ${mailError.message}`,
        appointment,
      });
    }

    return res.status(201).json({
      message: 'Appointment booked and confirmation email sent.',
      appointment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'That doctor and time slot were just booked. Please select another slot.',
      });
    }
    console.error('Booking error:', error);
    return res.status(500).json({ message: 'Failed to create appointment.' });
  }
});

// PATCH /api/appointments/:id — Staff/Admin reschedule booking with collision check
router.patch('/:id', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const { therapistId, date, time, type } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    let nextTherapistId = appointment.therapistId;
    let nextTherapistName = appointment.therapistName;
    let nextTherapistRole = appointment.therapistRole;

    if (therapistId && therapistId !== String(appointment.therapistId)) {
      const therapist = await Therapist.findById(therapistId);
      if (!therapist || !therapist.approved || !therapist.isActive) {
        return res.status(400).json({ message: 'Target doctor is not approved or active.' });
      }
      nextTherapistId = therapist._id;
      nextTherapistName = therapist.name;
      nextTherapistRole = therapist.roleTitle || therapist.specialization;
    }

    const nextDate = date || appointment.date;
    const nextTime = time || appointment.time;

    const conflict = await Appointment.findOne({
      _id: { $ne: appointment._id },
      therapistId: nextTherapistId,
      date: nextDate,
      time: nextTime,
      status: { $ne: 'Cancelled' },
    });

    if (conflict) {
      return res.status(409).json({
        message: `${nextTherapistName} is already booked on ${nextDate} at ${nextTime}.`,
      });
    }

    appointment.therapistId = nextTherapistId;
    appointment.therapistName = nextTherapistName;
    appointment.therapistRole = nextTherapistRole;
    appointment.date = nextDate;
    appointment.time = nextTime;
    if (type && ['Online', 'In-Person'].includes(type)) {
      appointment.type = type;
    }

    await appointment.save();
    return res.json({ message: 'Appointment rescheduled successfully.', appointment });
  } catch (error) {
    console.error('Reschedule error:', error);
    return res.status(500).json({ message: 'Failed to reschedule appointment.' });
  }
});

// PATCH /api/appointments/:id/status — role & ownership checks
router.patch('/:id/status', requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid appointment status.' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    if (req.user.role === 'patient') {
      const ownsAppointment =
        (appointment.patientId && appointment.patientId.toString() === req.user.id) ||
        appointment.patientEmail.toLowerCase() === req.user.email.toLowerCase();

      if (!ownsAppointment) {
        return res.status(403).json({ message: 'Forbidden. You can only manage your own appointments.' });
      }
      if (status !== 'Cancelled') {
        return res.status(403).json({ message: 'Patients can only cancel their appointments.' });
      }
    } else if (req.user.role === 'doctor') {
      const doctorProfile = await Therapist.findOne({ userId: req.user.id });
      if (
        !doctorProfile ||
        !appointment.therapistId ||
        appointment.therapistId.toString() !== doctorProfile._id.toString()
      ) {
        return res.status(403).json({ message: 'Forbidden. You can only update your own appointments.' });
      }
    } else if (!['staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    appointment.status = status;
    await appointment.save();

    if (status === 'Confirmed') {
      try {
        await sendBookingConfirmationEmail({
          to: appointment.patientEmail,
          patientName: appointment.patientName,
          therapistName: appointment.therapistName,
          date: appointment.date,
          time: appointment.time,
          type: appointment.type,
          status: 'Confirmed',
        });
      } catch (mailError) {
        return res.status(502).json({
          message: `Appointment status updated to Confirmed, but email delivery failed: ${mailError.message}`,
          appointment,
        });
      }
    }

    return res.json(appointment);
  } catch (error) {
    console.error('Status update error:', error);
    return res.status(500).json({ message: 'Failed to update appointment status.' });
  }
});

// DELETE /api/appointments/:id (Staff & Admin only)
router.delete('/:id', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }
    return res.json({ message: 'Appointment removed.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete appointment.' });
  }
});

module.exports = router;
