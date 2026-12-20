import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyEmail, resendOtp, loading } = useAuth();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState(location.state?.message || '');
  const fromLocation = location.state?.from;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    const res = await verifyEmail(email, otp);
    if (res.success) {
      const fromUrl = fromLocation ? `${fromLocation.pathname}${fromLocation.search || ''}` : null;
      if (
        fromUrl &&
        !fromLocation.pathname.startsWith('/dashboard') &&
        !fromLocation.pathname.startsWith('/doctor-dashboard')
      ) {
        navigate(fromUrl, { replace: true });
      } else {
        navigate('/profile', { replace: true });
      }
    } else {
      setError(res.message);
    }
  };

  const handleResend = async () => {
    setError('');
    setStatusMessage('');
    const res = await resendOtp(email);
    if (res.success) {
      setStatusMessage(res.message);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-mindDark-900 border border-pink-500/20 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 flex items-center justify-center mx-auto text-white shadow-lg shadow-pink-500/35">
            <Mail className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Verify Your Email</h1>
          <p className="text-xs text-slate-400">
            Enter the 6-digit OTP sent to your email address. The code expires in 15 minutes.
          </p>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs text-center flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="verify-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              id="verify-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 bg-mindDark-950 border border-mindDark-border rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-mindCyan"
            />
          </div>

          <div>
            <label htmlFor="verify-otp" className="block text-xs font-medium text-slate-300 mb-1.5">
              6-Digit Verification Code
            </label>
            <input
              id="verify-otp"
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              className="w-full px-4 py-3 bg-mindDark-950 border border-mindDark-border rounded-xl text-center text-xl font-bold tracking-[0.4em] text-white placeholder-slate-500 focus:outline-none focus:border-mindCyan"
            />
          </div>

          <button
            type="submit"
            disabled={loading || otp.length < 6}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 text-white font-semibold text-sm shadow-md cursor-pointer disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
          </button>
        </form>

        <div className="flex items-center justify-between pt-2 border-t border-pink-500/20 text-xs">
          <button
            type="button"
            onClick={handleResend}
            disabled={loading || !email}
            className="inline-flex items-center gap-1.5 text-pink-400 hover:underline font-semibold cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Resend Code</span>
          </button>
          <Link to="/login" className="text-slate-400 hover:text-white hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
