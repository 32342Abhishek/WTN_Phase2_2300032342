import axios from 'axios';
// Base URL of the Spring Boot backend. Override in a .env file:
//   VITE_API_BASE_URL=http://localhost:8080
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const api = axios.create({ baseURL, headers: { 'Content-Type': 'application/json' } });
// Expected backend contract (Spring Boot Student REST API):
//   GET    /students        -> [{ studentId, studentName, department, email, marks }]
//   GET    /students/{id}   -> one student
//   POST   /students        -> created student
//   PUT    /students/{id}   -> updated student
//   DELETE /students/{id}   -> 200/204
export const studentApi = {
  baseURL,
  getAll: () => api.get('/students').then((r) => r.data),
  getById: (id) => api.get(`/students/${id}`).then((r) => r.data),
  create: (student) => api.post('/students', student).then((r) => r.data),
  update: (id, student) => api.put(`/students/${id}`, student).then((r) => r.data),
  remove: (id) => api.delete(`/students/${id}`),
};
export function describeError(error) {
  if (error.response) return `Backend responded ${error.response.status}: ` +
    (error.response.data?.message || JSON.stringify(error.response.data));
  if (error.request) return `Cannot reach the backend at ${baseURL}. ` +
    'Start the Spring Boot Student API (Day 01/02) or set VITE_API_BASE_URL in .env, then retry.';
  return error.message;
}
