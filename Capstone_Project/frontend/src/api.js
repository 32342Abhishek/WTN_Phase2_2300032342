import axios from 'axios';

// Gateway base URL. A refused connection fails fast; the generous timeout
// only matters when the backend is up but slow (cold start / first query),
// so a slow-but-running backend is never mistaken for a dead one.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 8000,
});

api.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('sk_user') || 'null');
    if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  } catch { /* ignore */ }
  return config;
});

// Robust backend detection. /api/products is authoritative (it goes through
// the gateway route + CORS and returns the data the UI needs). If that fails
// with a gateway/service error, fall back to the gateway actuator health
// endpoint: gateway up but product-service still starting still counts as
// connected, and the caller keeps re-checking for product data.
export async function probeBackend() {
  try {
    const { data } = await api.get('/api/products', { timeout: 6000 });
    return { online: true, products: data };
  } catch (e) {
    if (e?.response && e.response.status < 500) return { online: true, products: null };
    try {
      await api.get('/actuator/health', { timeout: 4000 });
      return { online: true, products: null };
    } catch {
      return { online: false, products: null };
    }
  }
}

export default api;
