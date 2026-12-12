import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// har request ke saath token Authorization header mein jata hai
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// token ghalat ya purana ho (401) to logout karke login par bhejo.
// login, register aur /auth/me ki apni 401 ko nahi chhedte (wo apna message dikhate hain).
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
