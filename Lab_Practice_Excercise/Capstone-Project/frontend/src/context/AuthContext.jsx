import { createContext, useContext, useState } from 'react';
import api from '../api/axiosClient.js';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sms_user')); } catch { return null; }
  });
  const saveSession = (data) => {
    localStorage.setItem('sms_token', data.token);
    const sessionUser = { username: data.username, role: data.role };
    localStorage.setItem('sms_user', JSON.stringify(sessionUser));
    setUser(sessionUser);
  };
  const login = async (username, password) => {
    const { data } = await api.post('/api/auth/login', { username, password });
    saveSession(data);
    return data;
  };
  const register = async (username, password, email) => {
    const { data } = await api.post('/api/auth/register', { username, password, email });
    saveSession(data);
    return data;
  };
  const logout = () => {
    localStorage.removeItem('sms_token');
    localStorage.removeItem('sms_user');
    setUser(null);
  };
  const isAdmin = user?.role === 'ADMIN';
  const canWrite = user?.role === 'ADMIN' || user?.role === 'FACULTY';
  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAdmin, canWrite }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
