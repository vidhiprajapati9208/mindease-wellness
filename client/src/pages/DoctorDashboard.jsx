import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  UserCheck,
  AlertCircle,
  Save,
  Video,
  MapPin,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import TherapistAvatar from '../components/TherapistAvatar';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const ALL_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:30 AM',
  '01:00 PM',
  '02:30 PM',
  '04:00 PM',
  '05:15 PM',
];

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('appointments'); // appointments | profile
  const [apptFilter, setApptFilter] = useState('upcoming'); // upcoming | past | all
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({
    totalAppointments: 0,
    upcoming: 0,
    confirmed: 0,
    completed: 0,
  });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: '',
    qualification: '',
    roleTitle: '',
    specialization: '',
    experience: 1,
    fee: '',
    registrationNumber: '',
    imageUrl: '',
    summary: '',
    bio: '',
    languagesText: 'English',
    sessionModes: ['Online', 'In-Person'],
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    availableSlots: ['09:00 AM', '10:00 AM', '11:30 AM', '01:00 PM', '02:30 PM', '04:00 PM'],
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [apptsRes, statsRes, meRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/appointments/stats'),
        api.get('/therapists/me'),
      ]);
      setAppointments(Array.isArray(apptsRes.data) ? apptsRes.data : []);
      if (statsRes.data) setStats(statsRes.data);
      if (meRes.data) {
        const doc = meRes.data;
        setProfile(doc);
        setProfileForm({
          name: doc.name || '',
          qualification: doc.qualification || '',
          roleTitle: doc.roleTitle || '',
          specialization: doc.specialization || '',
          experience: doc.experience || 1,
          fee: doc.fee || '',
          registrationNumber: doc.registrationNumber || '',
          imageUrl: doc.imageUrl || '',
          summary: doc.summary || '',
          bio: doc.bio || '',
          languagesText: Array.isArray(doc.languages) ? doc.languages.join(', ') : 'English',
          sessionModes: Array.isArray(doc.sessionModes) && doc.sessionModes.length ? doc.sessionModes : ['Online', 'In-Person'],
          availableDays: Array.isArray(doc.availableDays) ? doc.availableDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          availableSlots: Array.isArray(doc.availableSlots) ? doc.availableSlots : ALL_SLOTS,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctor dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    setError('');
    setActionMessage('');
    try {
      const res = await api.patch(`/appointments/${id}/status`, { status });
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, ...res.data } : a))
      );
      const statsRes = await api.get('/appointments/stats');
      if (statsRes.data) setStats(statsRes.data);
      setActionMessage(
        status === 'Confirmed'
          ? 'Appointment confirmed and confirmation email sent to patient.'
          : `Appointment marked as ${status}.`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update appointment status.');
    }
  };

  const toggleArrayValue = (field, value) => {
    setProfileForm((prev) => {
      const current = prev[field] || [];
      const exists = current.includes(value);
      return {
        ...prev,
        [field]: exists ? current.filter((item) => item !== value) : [...current, value],
      };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setActionMessage('');
    try {
      const payload = {
        name: profileForm.name,
        qualification: profileForm.qualification,
        roleTitle: profileForm.roleTitle,
        specialization: profileForm.specialization,
        experience: Number(profileForm.experience) || 0,
        fee: profileForm.fee,
        registrationNumber: profileForm.registrationNumber,
        imageUrl: profileForm.imageUrl,
        summary: profileForm.summary,
        bio: profileForm.bio,
        languages: profileForm.languagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        sessionModes: profileForm.sessionModes,
        availableDays: profileForm.availableDays,
        availableSlots: profileForm.availableSlots,
      };
      const res = await api.put('/therapists/me', payload);
      if (res.data?.therapist) setProfile(res.data.therapist);
      setActionMessage(res.data?.message || 'Profile and availability saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save doctor profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const filteredAppointments = appointments.filter((a) => {
    if (apptFilter === 'upcoming') {
      return ['Upcoming', 'Confirmed', 'In Session'].includes(a.status);
    }
    if (apptFilter === 'past') {
      return ['Completed', 'Cancelled'].includes(a.status);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-mindDark-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Doctor Portal — {profile?.name || user?.name}
          </h1>
          <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
            Manage patient appointments, confirm sessions, and keep your clinical profile updated.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-mindDark-900 border border-[#e5c9c5] dark:border-mindDark-border text-sm font-semibold text-stone-700 dark:text-slate-200 hover:bg-[#faecea] cursor-pointer"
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

      {/* Approval Status Banner */}
      {profile && !profile.approved && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-semibold">Pending Administrator Approval</p>
            <p className="text-xs mt-0.5">
              Complete your profile and availability below. Once an admin approves your account, patients will see you on the Therapists page and can book sessions with you.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm">
          {error}
        </div>
      )}

      {actionMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8f2940] dark:text-rose-300">Total Sessions</p>
          <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.totalAppointments || 0}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">Pending Confirmation</p>
          <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.upcoming || 0}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Confirmed</p>
          <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.confirmed || 0}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">Completed</p>
          <p className="text-3xl font-bold text-stone-900 dark:text-white mt-1">{stats.completed || 0}</p>
        </div>
      </div>

      {/* Portal Tabs */}
      <div className="flex gap-2 border-b border-[#ead6d2] dark:border-mindDark-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('appointments')}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'appointments'
              ? 'bg-dustyRose text-white shadow-sm'
              : 'bg-white dark:bg-mindDark-900 text-stone-700 dark:text-slate-300 border border-[#e5c9c5] dark:border-mindDark-border'
          }`}
        >
          My Appointments ({appointments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-dustyRose text-white shadow-sm'
              : 'bg-white dark:bg-mindDark-900 text-stone-700 dark:text-slate-300 border border-[#e5c9c5] dark:border-mindDark-border'
          }`}
        >
          My Profile &amp; Availability
        </button>
      </div>

      {activeTab === 'appointments' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['upcoming', 'past', 'all'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setApptFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                  apptFilter === f
                    ? 'bg-[#8f2940] text-white'
                    : 'bg-[#faecea] dark:bg-mindDark-900 text-[#8f2940] dark:text-rose-200 border border-[#e5c9c5] dark:border-mindDark-border'
                }`}
              >
                {f} Appointments
              </button>
            ))}
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-stone-500 dark:text-slate-400">
              Loading your schedule...
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border text-center text-sm text-stone-600 dark:text-slate-400">
              No appointments found in this view.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAppointments.map((apt) => (
                <div
                  key={apt._id}
                  className="p-5 rounded-2xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                        {apt.patientName}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          apt.status === 'Confirmed'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : apt.status === 'Completed'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                            : apt.status === 'Cancelled'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-slate-400">
                      {apt.patientEmail} • {apt.patientPhone}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-stone-700 dark:text-slate-300 pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
                        {apt.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
                        {apt.time}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        {apt.type === 'Online' ? (
                          <Video className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
                        ) : (
                          <MapPin className="w-4 h-4 text-[#8f2940] dark:text-rose-300" />
                        )}
                        {apt.type}
                      </span>
                    </div>
                    {(apt.issue || apt.clinicalDetails) && (
                      <p className="text-xs text-stone-600 dark:text-slate-400 pt-1">
                        Notes: {apt.issue || apt.clinicalDetails}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {apt.status === 'Upcoming' && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(apt._id, 'Confirmed')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Confirm</span>
                      </button>
                    )}
                    {['Upcoming', 'Confirmed', 'In Session'].includes(apt.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(apt._id, 'Completed')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Complete</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(apt._id, 'Cancelled')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSaveProfile}
          className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-mindDark-900 border border-[#ead6d2] dark:border-mindDark-border shadow-sm space-y-6"
        >
          <div className="flex items-center gap-4 pb-4 border-b border-[#f0dbd7] dark:border-mindDark-border">
            <TherapistAvatar
              src={profileForm.imageUrl}
              name={profileForm.name || user?.name}
              alt={profileForm.name || 'Doctor profile'}
              width={72}
              height={72}
              className="w-18 h-18 rounded-full object-cover shrink-0"
            />
            <div>
              <h2 className="text-xl font-bold text-stone-900 dark:text-white">
                Clinical Profile &amp; Schedule
              </h2>
              <p className="text-xs text-stone-600 dark:text-slate-400">
                Changes save directly to MongoDB and appear on your public therapist page once approved.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Qualification
              </label>
              <input
                type="text"
                required
                value={profileForm.qualification}
                onChange={(e) => setProfileForm({ ...profileForm, qualification: e.target.value })}
                placeholder="e.g. PhD in Clinical Psychology"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Clinical Role Title
              </label>
              <input
                type="text"
                value={profileForm.roleTitle}
                onChange={(e) => setProfileForm({ ...profileForm, roleTitle: e.target.value })}
                placeholder="e.g. Clinical Psychologist"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Primary Specialty
              </label>
              <input
                type="text"
                required
                value={profileForm.specialization}
                onChange={(e) => setProfileForm({ ...profileForm, specialization: e.target.value })}
                placeholder="e.g. Anxiety & Burnout Specialist"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Years of Experience
              </label>
              <input
                type="number"
                min={0}
                value={profileForm.experience}
                onChange={(e) => setProfileForm({ ...profileForm, experience: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Session Fee
              </label>
              <input
                type="text"
                value={profileForm.fee}
                onChange={(e) => setProfileForm({ ...profileForm, fee: e.target.value })}
                placeholder="e.g. ₹1,800 / 50 min"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Languages (comma separated)
              </label>
              <input
                type="text"
                value={profileForm.languagesText}
                onChange={(e) => setProfileForm({ ...profileForm, languagesText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Profile Photo URL
              </label>
              <input
                type="url"
                value={profileForm.imageUrl}
                onChange={(e) => setProfileForm({ ...profileForm, imageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
              Registration / License Number (Optional)
            </label>
            <input
              type="text"
              value={profileForm.registrationNumber}
              onChange={(e) => setProfileForm({ ...profileForm, registrationNumber: e.target.value })}
              placeholder="Verified clinical registration ID"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
              Short Card Summary
            </label>
            <input
              type="text"
              value={profileForm.summary}
              onChange={(e) => setProfileForm({ ...profileForm, summary: e.target.value })}
              placeholder="1–2 sentence introduction shown on therapist directory cards"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
              Full Clinical Bio
            </label>
            <textarea
              rows={4}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              placeholder="Describe your therapeutic approaches and areas of care..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fdf9f7] dark:bg-mindDark-950 border border-[#e5c9c5] dark:border-mindDark-border text-sm text-stone-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-stone-700 dark:text-slate-300 mb-2">
                Available Days
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_DAYS.map((day) => {
                  const selected = profileForm.availableDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleArrayValue('availableDays', day)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        selected
                          ? 'bg-dustyRose text-white'
                          : 'bg-[#faecea] dark:bg-mindDark-950 text-[#8f2940] dark:text-rose-200 border border-[#e5c9c5] dark:border-mindDark-border'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-stone-700 dark:text-slate-300 mb-2">
                Session Modes
              </p>
              <div className="flex flex-wrap gap-2">
                {['Online', 'In-Person'].map((mode) => {
                  const selected = profileForm.sessionModes.includes(mode);
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => toggleArrayValue('sessionModes', mode)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        selected
                          ? 'bg-dustyRose text-white'
                          : 'bg-[#faecea] dark:bg-mindDark-950 text-[#8f2940] dark:text-rose-200 border border-[#e5c9c5] dark:border-mindDark-border'
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-stone-700 dark:text-slate-300 mb-2">
              Available Time Slots
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_SLOTS.map((slot) => {
                const selected = profileForm.availableSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => toggleArrayValue('availableSlots', slot)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                      selected
                        ? 'bg-[#8f2940] text-white'
                        : 'bg-[#faecea] dark:bg-mindDark-950 text-[#8f2940] dark:text-rose-200 border border-[#e5c9c5] dark:border-mindDark-border'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white font-semibold text-sm shadow-sm cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{savingProfile ? 'Saving...' : 'Save Profile & Availability'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default DoctorDashboard;
