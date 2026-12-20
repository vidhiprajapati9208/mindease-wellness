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
      const status = error.response?.status;
      const serverMsg = error.response?.data?.message || '';
      if (!error.response || status >= 500 || (status === 403 && serverMsg.includes('CORS'))) {
        return {
          success: false,
          message: 'Cannot reach the server. Please try again.',
        };
      }
      if (status === 401) {
        return {
          success: false,
          message: 'Invalid email or password',
        };
      }
      return {
        success: false,
        message: serverMsg || 'Cannot reach the server. Please try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, phone = '') => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { name, email, password, phone });
      const { user: userData } = response.data;
      setUser(userData);
      return { success: true, user: userData, message: response.data?.message };
    } catch (error) {
      const status = error.response?.status;
      const serverMsg = error.response?.data?.message || '';
      if (!error.response || status >= 500 || (status === 403 && serverMsg.includes('CORS'))) {
        return {
          success: false,
          message: 'Cannot reach the server. Please try again.',
        };
      }
      return {
        success: false,
        message: serverMsg || 'Registration failed. Please check your details and try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (newPassword, currentPassword = '') => {
    setLoading(true);
    try {
      const response = await api.post('/auth/change-password', { newPassword, currentPassword });
      if (response.data?.user) {
        setUser(response.data.user);
      }
      return { success: true, user: response.data?.user, message: response.data?.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Unable to update password.',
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
        changePassword,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
