import axios from 'axios';
// All calls go through the API Gateway (8080). In dev the Vite proxy
// forwards /api to the gateway, so the base URL can stay empty.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: { 'Content-Type': 'application/json' },
});
// Attach the JWT (if present) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
// On 401 (expired/invalid token) clear the session and go to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401
        && !window.location.pathname.startsWith('/login')) {
      localStorage.removeItem('sms_token');
      localStorage.removeItem('sms_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response && error.response.data) {
    const data = error.response.data;
    if (Array.isArray(data.details) && data.details.length) return data.details.join('; ');
    if (data.message) return data.message;
  }
  if (error.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the API Gateway running on port 8080?';
  return fallback;
}
export default api;
