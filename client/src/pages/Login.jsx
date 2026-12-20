import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, User, AlertCircle } from 'lucide-react';

const Login = () => {
  const location = useLocation();
  const redirectMessage = location.state?.message || '';
  const fromLocation = location.state?.from;

  const [roleMode, setRoleMode] = useState('patient'); // 'admin' or 'patient'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleModeChange = (mode) => {
    setRoleMode(mode);
    setError('');
    if (mode === 'admin') {
      setEmail('admin@mindease.com');
      setPassword('admin123');
    } else {
      setEmail('patient@mindease.com');
      setPassword('patient123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(email, password);
    if (res.success) {
      const fromUrl = fromLocation ? `${fromLocation.pathname}${fromLocation.search || ''}` : null;
      const canAccessFrom =
        fromUrl &&
        (!fromLocation.pathname.startsWith('/dashboard') || res.user.role === 'admin');

      if (canAccessFrom) {
        navigate(fromUrl, { replace: true });
      } else if (res.user.role === 'admin') {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/profile', { replace: true });
      }
    } else {
      setError(res.message || 'Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        {/* Portal Role Switcher Tabs */}
        <div className="flex rounded-xl bg-mindDark-900 border border-pink-500/20 p-1 text-xs font-semibold shadow-sm">
          <button
            type="button"
            onClick={() => handleModeChange('admin')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              roleMode === 'admin'
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/30'
                : 'text-slate-400 hover:text-pink-300'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Clinic Staff / Admin</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('patient')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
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
          {/* Top Shield Icon */}
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 flex items-center justify-center mx-auto text-white shadow-lg shadow-pink-500/35 animate-float">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {roleMode === 'admin' ? 'Clinic Staff Portal' : 'Patient Portal'}
            </h2>
            <p className="text-xs text-slate-400">
              {roleMode === 'admin'
                ? 'Restricted access. Please sign in with your administrative credentials.'
                : 'Sign in to book appointments, read full wellness guides, and review your sessions.'}
            </p>
          </div>

          {redirectMessage && !error && (
            <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-700/60 text-amber-200 text-xs text-center flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{redirectMessage}</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs text-center">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {roleMode === 'admin' ? 'Staff Email Address' : 'Patient Email Address'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={roleMode === 'admin' ? 'admin@mindease.com' : 'patient@mindease.com'}
                  className="w-full pl-10 pr-4 py-2.5 bg-mindDark-950 border border-mindDark-border rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-mindCyan transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-mindDark-950 border border-mindDark-border rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-mindCyan transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="text-right">
              <Link to="/contact" className="text-xs text-mindCyan hover:underline">
                Contact IT Support
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-600 hover:to-rose-600 text-white font-semibold text-sm shadow-md shadow-pink-500/35 hover:scale-[1.02] active:scale-98 transition-all cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{loading ? 'Authenticating...' : 'Secure login'}</span>
            </button>
          </form>

          {/* Quick Demo fill credentials box */}
          <div className="pt-2 border-t border-pink-500/20 text-center space-y-2">
            <p className="text-xs text-slate-400">
              Don't have an account?{' '}
              <Link
                to="/register"
                state={location.state}
                className="text-pink-400 hover:underline font-semibold"
              >
                Sign up here
              </Link>
            </p>
            <p className="text-[11px] text-pink-300 font-medium">⚡ Quick Evaluation Demo Login:</p>
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => handleModeChange('admin')}
                className="px-3 py-1 rounded bg-pink-500/10 hover:bg-pink-500/20 text-[11px] text-pink-300 border border-pink-500/30 transition-colors"
              >
                Admin (admin123)
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('patient')}
                className="px-3 py-1 rounded bg-pink-500/10 hover:bg-pink-500/20 text-[11px] text-pink-300 border border-pink-500/30 transition-colors"
              >
                Patient (patient123)
              </button>
            </div>
          </div>

          {/* HIPAA Notice */}
          <p className="text-[10px] text-slate-400 text-center leading-relaxed">
            Unauthorized access to patient records is strictly prohibited under HIPAA and local regulations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
