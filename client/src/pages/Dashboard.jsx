import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Users,
  CalendarDays,
  Plus,
  RefreshCw,
  LogOut,
  X,
  UserPlus,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Edit3,
} from 'lucide-react';

const AVAILABLE_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:30 AM',
  '01:00 PM',
  '02:30 PM',
  '04:00 PM',
  '05:15 PM',
];

const Dashboard = () => {
  const { user, isAdmin, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('appointments'); // appointments | doctors | team (admin only)
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [team, setTeam] = useState([]);
  const [stats, setStats] = useState({
    patientsToday: 0,
    upcoming: 0,
    confirmed: 0,
    completed: 0,
    providersActive: 0,
    totalPatients: 0,
    totalTeam: 0,
    pendingDoctorApprovals: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Create Booking Modal
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    therapistId: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00 AM',
    type: 'In-Person',
    issue: '',
  });
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Reschedule Modal
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    therapistId: '',
    date: '',
    time: '',
    type: 'In-Person',
  });
  const [submittingReschedule, setSubmittingReschedule] = useState(false);

  // Admin Add Team Member Form (no email invite — temporary password)
  const [teamForm, setTeamForm] = useState({
    name: '',
    email: '',
    role: 'doctor',
    temporaryPassword: '',
    specialization: '',
    qualification: '',
    experience: 3,
    roleTitle: 'Clinical Therapist',
  });
  const [creatingMember, setCreatingMember] = useState(false);

  // Admin Reset User Temporary Password Modal
  const [allUsers, setAllUsers] = useState([]);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetTempPassword, setResetTempPassword] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);

  const approvedDoctors = doctors.filter((d) => d.approved && d.isActive);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const requests = [
        api.get('/appointments'),
        api.get('/appointments/stats'),
        api.get('/therapists/all'),
      ];
      if (isAdmin) {
        requests.push(api.get('/team'));
        requests.push(api.get('/auth/users'));
      }

      const [apptsRes, statsRes, docsRes, teamRes, usersRes] = await Promise.all(requests);
      setAppointments(Array.isArray(apptsRes.data) ? apptsRes.data : []);
      if (statsRes.data) setStats(statsRes.data);
      const docsList = Array.isArray(docsRes.data) ? docsRes.data : [];
      setDoctors(docsList);
      if (docsList.length > 0 && !bookingForm.therapistId) {
        const firstApproved = docsList.find((d) => d.approved && d.isActive) || docsList[0];
        if (firstApproved) {
          setBookingForm((prev) => ({ ...prev, therapistId: firstApproved._id }));
        }
      }
      if (teamRes && Array.isArray(teamRes.data)) {
        setTeam(teamRes.data);
      }
      if (usersRes && Array.isArray(usersRes.data)) {
        setAllUsers(usersRes.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load clinic dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [isAdmin]);

  const handleStatusChange = async (id, status) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.patch(`/appointments/${id}/status`, { status });
      setAppointments((prev) => prev.map((a) => (a._id === id ? { ...a, ...res.data } : a)));
      const statsRes = await api.get('/appointments/stats');
      if (statsRes.data) setStats(statsRes.data);
      setFeedback(`Appointment status updated to ${status}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setSubmittingBooking(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.post('/appointments', bookingForm);
      if (res.data?.appointment) {
        setAppointments((prev) => [res.data.appointment, ...prev]);
      }
      setShowBookingModal(false);
      setBookingForm((prev) => ({
        ...prev,
        patientName: '',
        patientEmail: '',
        patientPhone: '',
        issue: '',
      }));
      const statsRes = await api.get('/appointments/stats');
      if (statsRes.data) setStats(statsRes.data);
      setFeedback(res.data?.message || 'Appointment booked successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  const openReschedule = (apt) => {
    setRescheduleTarget(apt);
    setRescheduleForm({
      therapistId: apt.therapistId || approvedDoctors[0]?._id || '',
      date: apt.date,
      time: apt.time,
      type: apt.type || 'In-Person',
    });
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    setSubmittingReschedule(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.patch(`/appointments/${rescheduleTarget._id}`, rescheduleForm);
      if (res.data?.appointment) {
        setAppointments((prev) =>
          prev.map((a) => (a._id === rescheduleTarget._id ? res.data.appointment : a))
        );
      }
      setRescheduleTarget(null);
      setFeedback(res.data?.message || 'Appointment rescheduled.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reschedule appointment.');
    } finally {
      setSubmittingReschedule(false);
    }
  };

  const handleCreateMemberSubmit = async (e) => {
    e.preventDefault();
    setCreatingMember(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.post('/team/add', teamForm);
      setFeedback(res.data?.message || 'Team member created successfully.');
      setTeamForm({
        name: '',
        email: '',
        role: 'doctor',
        temporaryPassword: '',
        specialization: '',
        qualification: '',
        experience: 3,
        roleTitle: 'Clinical Therapist',
      });
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add team member.');
    } finally {
      setCreatingMember(false);
    }
  };

  const handleToggleActive = async (member) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.patch(`/team/${member.id}/status`, { isActive: !member.isActive });
      setFeedback(res.data?.message || 'Account status updated.');
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update account status.');
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResettingPassword(true);
    setError('');
    setFeedback('');
    try {
      const targetId = resetTarget._id || resetTarget.id;
      const res = await api.patch(`/team/${targetId}/reset-password`, {
        temporaryPassword: resetTempPassword,
      });
      setFeedback(res.data?.message || 'Temporary password updated.');
      setResetTarget(null);
      setResetTempPassword('');
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set temporary password.');
    } finally {
      setResettingPassword(false);
    }
  };

  const handleToggleApproval = async (therapistId, currentApproved) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.patch(`/team/doctors/${therapistId}/approval`, {
        approved: !currentApproved,
      });
      setFeedback(res.data?.message || 'Doctor approval status updated.');
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update approval status.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-mindDark-border pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
              {isAdmin ? 'Admin & Clinic Dashboard' : 'Clinic Staff Dashboard'}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#faecea] dark:bg-pink-500/20 text-[#8f2940] dark:text-rose-200 border border-[#e3c2bd] dark:border-pink-500/30">
              {user?.role}
            </span>
          </div>
          <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
            Signed in as {user?.email}. Manage clinic schedules, bookings, and approved practitioners.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowBookingModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-wider shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Booking</span>
          </button>
          <button
            type="button"
            onClick={fetchAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-mindDark-900 border border-[#e5c9c5] dark:border-mindDark-border text-sm font-semibold text-stone-700 dark:text-slate-200 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-sm font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm">
          {error}
        </div>
      )}

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8f2940] dark:text-rose-300">Active Bookings</p>
          <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.patientsToday || 0}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Approved Doctors</p>
          <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.providersActive || 0}</p>
        </div>
        {isAdmin ? (
          <>
            <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">Verified Patients</p>
              <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.totalPatients || 0}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">Team Members</p>
              <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.totalTeam || 0}</p>
            </div>
          </>
        ) : (
          <>
            <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">Confirmed</p>
              <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.confirmed || 0}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">Completed</p>
              <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.completed || 0}</p>
            </div>
          </>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#ead6d2] dark:border-mindDark-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('appointments')}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer ${
            activeTab === 'appointments'
              ? 'bg-dustyRose text-white'
              : 'bg-white dark:bg-mindDark-900 text-stone-700 dark:text-slate-300 border border-[#e5c9c5] dark:border-mindDark-border'
          }`}
        >
          All Appointments ({appointments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('doctors')}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer ${
            activeTab === 'doctors'
              ? 'bg-dustyRose text-white'
              : 'bg-white dark:bg-mindDark-900 text-stone-700 dark:text-slate-300 border border-[#e5c9c5] dark:border-mindDark-border'
          }`}
        >
          Doctor Directory ({doctors.length})
        </button>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab('team')}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer ${
              activeTab === 'team'
                ? 'bg-dustyRose text-white'
                : 'bg-white dark:bg-mindDark-900 text-stone-700 dark:text-slate-300 border border-[#e5c9c5] dark:border-mindDark-border'
            }`}
          >
            Manage Team ({team.length})
          </button>
        )}
      </div>

      {/* Tab 1: Appointments */}
      {activeTab === 'appointments' && (
        <div className="bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border rounded-3xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-sm text-stone-500">Loading appointments...</div>
          ) : appointments.length === 0 ? (
            <div className="p-8 text-center text-sm text-stone-500">No appointments booked yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#faecea] dark:bg-mindDark-950 text-[#8f2940] dark:text-rose-200 text-xs uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Patient</th>
                    <th className="px-5 py-3.5">Doctor</th>
                    <th className="px-5 py-3.5">Schedule</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f3e4e1] dark:divide-mindDark-border">
                  {appointments.map((apt) => (
                    <tr key={apt._id} className="hover:bg-[#fdf9f7] dark:hover:bg-mindDark-950/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-stone-900 dark:text-white">{apt.patientName}</p>
                        <p className="text-xs text-stone-500 dark:text-slate-400">
                          {apt.patientEmail} • {apt.patientPhone}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-stone-900 dark:text-white">{apt.therapistName}</p>
                        <p className="text-xs text-stone-500 dark:text-slate-400">{apt.type}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-stone-900 dark:text-white font-medium">{apt.date}</p>
                        <p className="text-xs text-stone-500 dark:text-slate-400">{apt.time}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#faecea] dark:bg-pink-500/20 text-[#8f2940] dark:text-rose-200">
                          {apt.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => openReschedule(apt)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-mindDark-950 text-stone-700 dark:text-slate-200 text-xs font-semibold cursor-pointer hover:bg-stone-200"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Reschedule</span>
                          </button>
                          {apt.status !== 'Confirmed' && apt.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(apt._id, 'Confirmed')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Confirm
                            </button>
                          )}
                          {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(apt._id, 'Completed')}
                              className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Complete
                            </button>
                          )}
                          {apt.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(apt._id, 'Cancelled')}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Doctors List */}
      {activeTab === 'doctors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.length === 0 ? (
            <div className="col-span-full p-8 text-center rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border text-sm text-stone-500">
              No doctors added yet.
            </div>
          ) : (
            doctors.map((doc) => (
              <div
                key={doc._id}
                className="p-6 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-lg text-stone-900 dark:text-white">{doc.name}</h2>
                    <p className="text-xs font-semibold text-[#8f2940] dark:text-rose-300">
                      {doc.qualification}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      doc.approved
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {doc.approved ? 'Approved' : 'Pending Approval'}
                  </span>
                </div>
                <p className="text-sm text-stone-700 dark:text-slate-300">{doc.specialization}</p>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  {doc.experience} yrs exp • {doc.email}
                </p>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  Days: {(doc.availableDays || []).join(', ')}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Manage Team (Admin ONLY) */}
      {isAdmin && activeTab === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add Doctor or Staff Form */}
          <form
            onSubmit={handleCreateMemberSubmit}
            className="lg:col-span-5 p-6 rounded-3xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#8f2940] dark:text-rose-300" />
              <h2 className="text-xl font-bold text-stone-900 dark:text-white">
                Add Doctor or Clinic Staff
              </h2>
            </div>
            <p className="text-xs text-stone-600 dark:text-slate-400">
              Create a doctor or staff account with a temporary password. They will change it on first login.
            </p>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={teamForm.name}
                onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                placeholder="Dr. Ananya Rao"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={teamForm.email}
                onChange={(e) => setTeamForm({ ...teamForm, email: e.target.value })}
                placeholder="doctor@clinic.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                  Role
                </label>
                <select
                  value={teamForm.role}
                  onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
                >
                  <option value="doctor">Doctor / Therapist</option>
                  <option value="staff">Clinic Staff</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                  Temporary Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={teamForm.temporaryPassword}
                  onChange={(e) => setTeamForm({ ...teamForm, temporaryPassword: e.target.value })}
                  placeholder="Min 8 chars"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
                />
              </div>
            </div>

            {teamForm.role === 'doctor' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                    Specialty
                  </label>
                  <input
                    type="text"
                    required
                    value={teamForm.specialization}
                    onChange={(e) => setTeamForm({ ...teamForm, specialization: e.target.value })}
                    placeholder="Anxiety & Stress Therapy"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                      Qualification
                    </label>
                    <input
                      type="text"
                      required
                      value={teamForm.qualification}
                      onChange={(e) => setTeamForm({ ...teamForm, qualification: e.target.value })}
                      placeholder="M.Phil Clinical Psy"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                      Years Exp
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={teamForm.experience}
                      onChange={(e) => setTeamForm({ ...teamForm, experience: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={creatingMember}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
            >
              <UserPlus className="w-4 h-4" />
              <span>{creatingMember ? 'Creating Account...' : 'Add Team Member'}</span>
            </button>
          </form>

          {/* Team & Password Reset Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border rounded-3xl overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-[#f0dbd7] dark:border-mindDark-border flex items-center justify-between">
                <h2 className="text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#8f2940] dark:text-rose-300" />
                  <span>Clinic Team &amp; Doctor Approvals</span>
                </h2>
              </div>

              <div className="divide-y divide-[#f3e4e1] dark:divide-mindDark-border">
                {team.map((member) => (
                  <div key={member.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-stone-900 dark:text-white">{member.name}</span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#faecea] dark:bg-pink-500/20 text-[#8f2940] dark:text-rose-200">
                          {member.role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            member.isActive
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {member.isActive ? 'Active' : 'Deactivated'}
                        </span>
                        {member.mustChangePassword && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            Temp Password Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500 dark:text-slate-400">{member.email}</p>
                      {member.therapistProfile && (
                        <p className="text-xs text-stone-600 dark:text-slate-300">
                          {member.therapistProfile.qualification} • {member.therapistProfile.specialization} ({member.therapistProfile.experience} yrs) •{' '}
                          <strong className={member.therapistProfile.approved ? 'text-emerald-600 dark:text-emerald-300' : 'text-amber-600 dark:text-amber-300'}>
                            {member.therapistProfile.approved ? 'Approved Publicly' : 'Not Yet Approved'}
                          </strong>
                        </p>
                      )}
                    </div>

                    {member.role !== 'admin' && (
                      <div className="flex flex-wrap gap-2">
                        {member.therapistProfile && (
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleApproval(
                                member.therapistProfile.id,
                                member.therapistProfile.approved
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer ${
                              member.therapistProfile.approved
                                ? 'bg-amber-600 hover:bg-amber-700'
                                : 'bg-emerald-600 hover:bg-emerald-700'
                            }`}
                          >
                            {member.therapistProfile.approved ? 'Unapprove' : 'Approve Doctor'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(member);
                            setResetTempPassword('');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Reset Password</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleActive(member)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            member.isActive
                              ? 'bg-rose-600 hover:bg-rose-700 text-white'
                              : 'bg-stone-700 hover:bg-stone-800 text-white'
                          }`}
                        >
                          {member.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Patient Password Reset Directory */}
            <div className="bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border rounded-3xl overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-[#f0dbd7] dark:border-mindDark-border">
                <h2 className="text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#8f2940] dark:text-rose-300" />
                  <span>Patient Accounts — Temporary Password Reset</span>
                </h2>
              </div>
              <div className="divide-y divide-[#f3e4e1] dark:divide-mindDark-border max-h-72 overflow-y-auto">
                {allUsers.filter((u) => u.role === 'patient').length === 0 ? (
                  <p className="p-5 text-xs text-stone-500">No patient accounts registered yet.</p>
                ) : (
                  allUsers
                    .filter((u) => u.role === 'patient')
                    .map((patientUser) => (
                      <div key={patientUser._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-stone-900 dark:text-white">
                            {patientUser.name}
                          </p>
                          <p className="text-xs text-stone-500 dark:text-slate-400">
                            {patientUser.email}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(patientUser);
                            setResetTempPassword('');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Set Temp Password</span>
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateBooking}
            className="w-full max-w-lg bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-stone-900 dark:text-white">
                Create Booking for Patient
              </h2>
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Patient Full Name"
                value={bookingForm.patientName}
                onChange={(e) => setBookingForm({ ...bookingForm, patientName: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
              <input
                type="email"
                required
                placeholder="Patient Email"
                value={bookingForm.patientEmail}
                onChange={(e) => setBookingForm({ ...bookingForm, patientEmail: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="tel"
                required
                placeholder="Patient Phone"
                value={bookingForm.patientPhone}
                onChange={(e) => setBookingForm({ ...bookingForm, patientPhone: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
              <select
                required
                value={bookingForm.therapistId}
                onChange={(e) => setBookingForm({ ...bookingForm, therapistId: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              >
                <option value="">Select Approved Doctor</option>
                {approvedDoctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="date"
                required
                value={bookingForm.date}
                onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
              <select
                value={bookingForm.time}
                onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              >
                {AVAILABLE_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={bookingForm.type}
                onChange={(e) => setBookingForm({ ...bookingForm, type: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              >
                <option value="In-Person">In-Person</option>
                <option value="Online">Online</option>
              </select>
            </div>

            <textarea
              rows={2}
              placeholder="Reason / Clinical Notes (Optional)"
              value={bookingForm.issue}
              onChange={(e) => setBookingForm({ ...bookingForm, issue: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
            />

            <button
              type="submit"
              disabled={submittingBooking || approvedDoctors.length === 0}
              className="w-full py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
            >
              {submittingBooking ? 'Creating Booking...' : 'Confirm Booking'}
            </button>
          </form>
        </div>
      )}

      {/* Admin Set Temporary Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleResetPasswordSubmit}
            className="w-full max-w-md bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                Set Temporary Password
              </h2>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                aria-label="Close modal"
                className="p-1.5 text-stone-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-stone-600 dark:text-slate-400">
              Setting a temporary password for <strong>{resetTarget.name}</strong> ({resetTarget.email}). They will be required to choose a new password on next sign-in.
            </p>
            <input
              type="password"
              required
              minLength={8}
              value={resetTempPassword}
              onChange={(e) => setResetTempPassword(e.target.value)}
              placeholder="Enter new temporary password (min 8 chars)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={resettingPassword}
              className="w-full py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
            >
              {resettingPassword ? 'Updating...' : 'Save Temporary Password'}
            </button>
          </form>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleRescheduleSubmit}
            className="w-full max-w-md bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                Reschedule: {rescheduleTarget.patientName}
              </h2>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                aria-label="Close modal"
                className="p-1.5 text-stone-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <select
              required
              value={rescheduleForm.therapistId}
              onChange={(e) => setRescheduleForm({ ...rescheduleForm, therapistId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
            >
              {approvedDoctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={rescheduleForm.date}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
              <select
                value={rescheduleForm.time}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, time: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              >
                {AVAILABLE_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submittingReschedule}
              className="w-full py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
            >
              {submittingReschedule ? 'Saving...' : 'Save Rescheduled Slot'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
