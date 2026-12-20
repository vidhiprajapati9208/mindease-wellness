import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, User, AlertCircle } from 'lucide-react';

const Login = () => {
  const location = useLocation();
  const redirectMessage = location.state?.message || '';
  const fromLocation = location.state?.from;

  const [roleMode, setRoleMode] = useState('patient'); // 'patient' or 'staff'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [needsVerifyEmail, setNeedsVerifyEmail] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleModeChange = (mode) => {
    setRoleMode(mode);
    setError('');
    setNeedsVerifyEmail('');
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNeedsVerifyEmail('');

    const res = await login(email, password, roleMode);
    if (res.success && res.user) {
      const fromUrl = fromLocation ? `${fromLocation.pathname}${fromLocation.search || ''}` : null;
      const role = res.user.role;

      if (role === 'doctor') {
        navigate('/doctor-dashboard', { replace: true });
      } else if (role === 'staff' || role === 'admin') {
        navigate('/dashboard', { replace: true });
      } else if (
        fromUrl &&
        !fromLocation.pathname.startsWith('/dashboard') &&
        !fromLocation.pathname.startsWith('/doctor-dashboard')
      ) {
        navigate(fromUrl, { replace: true });
      } else {
        navigate('/profile', { replace: true });
      }
    } else {
      if (res.requiresVerification) {
        setNeedsVerifyEmail(res.email || email);
      }
      setError(res.message || 'Invalid credentials.');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        {/* Portal Role Switcher Tabs */}
        <div className="flex rounded-xl bg-mindDark-900 border border-pink-500/20 p-1 text-xs font-semibold shadow-sm">
          <button
            type="button"
            onClick={() => handleModeChange('staff')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              roleMode === 'staff'
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/30'
                : 'text-slate-400 hover:text-pink-300'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Clinic Staff / Doctor</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('patient')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              roleMode === 'patient'
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/30'
                : 'text-slate-400 hover:text-pink-300'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Patient Portal</span>
          </button>
        </div>

        {/* Portal Card */}
        <div className="bg-mindDark-900 border border-pink-500/20 rounded-3xl p-8 sm:p-10 shadow-2xl relative space-y-6">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 flex items-center justify-center mx-auto text-white shadow-lg shadow-pink-500/35 animate-float">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {roleMode === 'staff' ? 'Clinic Staff & Doctor Portal' : 'Patient Portal'}
            </h1>
            <p className="text-xs text-slate-400">
              {roleMode === 'staff'
                ? 'Restricted access for invited clinicians, clinic staff, and administrators.'
                : 'Sign in with your verified email to book sessions and view your appointments.'}
            </p>
          </div>

          {redirectMessage && !error && (
            <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-700/60 text-amber-200 text-xs text-center flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{redirectMessage}</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs text-center space-y-2">
              <p>{error}</p>
              {needsVerifyEmail && (
                <Link
                  to="/verify-email"
                  state={{ email: needsVerifyEmail, from: fromLocation }}
                  className="inline-block font-semibold text-pink-300 underline hover:text-white"
                >
                  Verify your email with OTP →
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                {roleMode === 'staff' ? 'Work Email Address' : 'Patient Email Address'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2.5 bg-mindDark-950 border border-mindDark-border rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-mindCyan transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 bg-mindDark-950 border border-mindDark-border rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-mindCyan transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <Link to="/forgot-password" className="text-pink-400 hover:underline font-medium">
                Forgot password?
              </Link>
              <Link to="/contact" className="text-slate-400 hover:text-white hover:underline">
                Need help?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-600 hover:to-rose-600 text-white font-semibold text-sm shadow-md shadow-pink-500/35 hover:scale-[1.02] active:scale-98 transition-all cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            </button>
          </form>

          {roleMode === 'patient' && (
            <div className="pt-3 border-t border-pink-500/20 text-center">
              <p className="text-xs text-slate-400">
                Don&apos;t have a patient account?{' '}
                <Link
                  to="/register"
                  state={location.state}
                  className="text-pink-400 hover:underline font-semibold"
                >
                  Sign up here
                </Link>
              </p>
            </div>
          )}

          <p className="text-[10px] text-slate-400 text-center leading-relaxed">
            Unauthorized access to patient records is strictly prohibited. Failed attempts trigger a 15-minute security lock.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
