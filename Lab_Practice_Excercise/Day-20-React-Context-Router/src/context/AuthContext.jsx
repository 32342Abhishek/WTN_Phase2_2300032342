import { createContext, useContext, useState } from 'react';
const AuthContext = createContext(null);
// Demo authentication only: any non-empty username/password logs in locally.
// Real apps must verify credentials on a backend (see capstone JWT work).
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = (username) => setUser({ username });
  const logout = () => setUser(null);
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
