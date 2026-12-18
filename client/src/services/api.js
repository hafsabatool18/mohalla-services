import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, timeout: 60000 });

// Send the token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is wrong or expired (401), log out and go to the login page.
// Login, register and /auth/me keep their own 401 handling so they can show their own errors.
const OWN_401 = ['/auth/login', '/auth/register', '/auth/me'];
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isOwn = OWN_401.some((path) => url.startsWith(path));
    if (error.response?.status === 401 && !isOwn && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
