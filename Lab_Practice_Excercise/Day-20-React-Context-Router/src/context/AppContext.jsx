import { createContext, useContext, useState } from 'react';
const AppContext = createContext(null);
export function AppProvider({ children }) {
  const [institute, setInstitute] = useState('Wipro TalentNext');
  const [darkHeader, setDarkHeader] = useState(true);
  return <AppContext.Provider value={{ institute, setInstitute, darkHeader, setDarkHeader }}>
    {children}</AppContext.Provider>;
}
export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
