import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [ready, setReady] = useState(false);
  useEffect(() => { if (!localStorage.getItem('taskflow_token')) { setReady(true); return; } api.get('/auth/me').then(r => setUser(r.data.user)).catch(() => localStorage.removeItem('taskflow_token')).finally(() => setReady(true)); }, []);
  const signIn = data => { localStorage.setItem('taskflow_token', data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('taskflow_token'); setUser(null); };
  return <AuthContext.Provider value={{ user, ready, signIn, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
