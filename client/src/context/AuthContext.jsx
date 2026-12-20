import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loading, setLoading] = useState(false);

  const refreshSession = async () => {
    if (typeof window === 'undefined') {
      setAuthChecking(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      if (res.data?.email) {
        setUser(res.data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthChecking(false);
    }
  };

  useEffect(() => {
    refreshSession();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('mindease:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('mindease:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password, portal = 'patient') => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password, portal });
      const { user: userData } = response.data;
      setUser(userData);
      return { success: true, user: userData };
    } catch (error) {
      const data = error.response?.data || {};
      return {
        success: false,
        message: data.message || 'Unable to sign in. Please check your credentials and try again.',
        requiresVerification: Boolean(data.requiresVerification),
        email: data.email || email,
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, phone = '') => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { name, email, password, phone });
      return {
        success: true,
        requiresVerification: true,
        email: response.data?.email || email,
        message: response.data?.message || 'Verification code sent to your email.',
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed. Please check your details and try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  const verifyEmail = async (email, otp) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/verify-email', { email, otp });
      setUser(response.data.user);
      return { success: true, user: response.data.user, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid or expired verification code.',
      };
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async (email) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/resend-otp', { email });
      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to resend verification code.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on sign out
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authChecking,
        isAdmin: user?.role === 'admin',
        isStaff: user?.role === 'staff',
        isDoctor: user?.role === 'doctor',
        isPatient: user?.role === 'patient',
        isClinicTeam: ['admin', 'staff'].includes(user?.role),
        isAuthenticated: Boolean(user),
        loading,
        login,
        register,
        verifyEmail,
        resendOtp,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
