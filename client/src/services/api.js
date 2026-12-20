import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mindease_token') || localStorage.getItem('mindcare_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses (missing or expired token) on non-auth requests
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthRequest = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem('mindease_token');
      localStorage.removeItem('mindease_user');
      localStorage.removeItem('mindcare_token');
      localStorage.removeItem('mindcare_user');
      window.dispatchEvent(new Event('mindease:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export default api;
