import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const status = error?.response?.status;
    const msg = error?.response?.data?.message || error.message;
    if (status === 401 && !error.config?._silent) {
      // Token invalid — clear and redirect on next render
      if (localStorage.getItem('token')) {
        localStorage.removeItem('token');
        if (!location.pathname.startsWith('/login')) {
          toast.error('Session expired — please log in.');
          setTimeout(() => (location.href = '/login'), 300);
        }
      }
    } else if (status && status >= 400 && !error.config?._silent) {
      toast.error(msg);
    }
    return Promise.reject(error);
  }
);

export default api;
