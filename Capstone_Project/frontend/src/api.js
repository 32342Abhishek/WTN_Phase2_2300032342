import axios from 'axios';

// Short timeout: if the backend is down we fall back to Offline demo mode fast,
// so the UI never hangs or blank-screens.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 2500,
});

api.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('sk_user') || 'null');
    if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  } catch { /* ignore */ }
  return config;
});

export default api;
