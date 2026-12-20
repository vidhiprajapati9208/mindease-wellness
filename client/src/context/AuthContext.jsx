import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const getStoredUser = () => {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem('mindease_user') || localStorage.getItem('mindcare_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem('mindease_user');
    localStorage.removeItem('mindcare_user');
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('mindease_token') || localStorage.getItem('mindcare_token') || null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem('mindease_token', token);
    } else {
      localStorage.removeItem('mindease_token');
      localStorage.removeItem('mindcare_token');
    }

    if (user) {
      localStorage.setItem('mindease_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('mindease_user');
      localStorage.removeItem('mindcare_user');
    }
  }, [token, user]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('mindease:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('mindease:unauthorized', handleUnauthorized);
  }, []);

  // Validate stored token on initial mount so expired/mock tokens are cleared immediately
  useEffect(() => {
    const verifySession = async () => {
      if (!token) return;
      try {
        const res = await api.get('/auth/me');
        if (res.data) {
          setUser({
            id: res.data._id || res.data.id,
            name: res.data.name,
            email: res.data.email,
            role: res.data.role,
          });
        }
      } catch {
        // 401 interceptor handles clearing invalid/expired tokens
      }
    };
    verifySession();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: jwtToken, user: userData } = response.data;
      setToken(jwtToken);
      setUser(userData);
      return { success: true, user: userData };
    } catch (error) {
      const message = error.response?.data?.message || 'Unable to sign in. Please check your credentials and try again.';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { name, email, password });
      const { token: jwtToken, user: userData } = response.data;
      setToken(jwtToken);
      setUser(userData);
      return { success: true, user: userData };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please check your details and try again.';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('mindease_token');
    localStorage.removeItem('mindease_user');
    localStorage.removeItem('mindcare_token');
    localStorage.removeItem('mindcare_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAdmin: user?.role === 'admin',
        isAuthenticated: !!(user && token),
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
