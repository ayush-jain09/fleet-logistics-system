import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, UserRole } from '@/types/fleet';
import api from '../lib/api';

interface AuthContextType {
  user: User | null;
  login: (role: UserRole) => void; // demo/mock login by role
  loginWithCredentials: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

const mockUsers: Record<UserRole, User> = {
  'Fleet Manager': { id: 'u1', email: 'manager@fleetflow.com', name: 'Alex Thompson', role: 'Fleet Manager' },
  'Dispatcher': { id: 'u2', email: 'dispatcher@fleetflow.com', name: 'Emma Davis', role: 'Dispatcher' },
  'Safety Officer': { id: 'u3', email: 'safety@fleetflow.com', name: 'Robert Chen', role: 'Safety Officer' },
  'Financial Analyst': { id: 'u4', email: 'analyst@fleetflow.com', name: 'Lisa Wong', role: 'Financial Analyst' },
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem('ff_user');
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });

  // Demo/mock login by role (keeps existing behavior)
  const login = (role: UserRole) => {
    const u = mockUsers[role];
    setUser(u);
    try { localStorage.setItem('ff_user', JSON.stringify(u)); } catch {}
  };

  // Realistic credential-based login (tries API, falls back to false)
  const loginWithCredentials = async (email: string, password: string) => {
    try {
      const data = await api.post('/api/auth/login', { email, password });
      const u: User = data.user;
      const token: string | undefined = data.token;
      const expiresIn: number | undefined = data.expiresIn; // seconds

      setUser(u);
      try {
        localStorage.setItem('ff_user', JSON.stringify(u));
        if (token) {
          localStorage.setItem('ff_token', token);
          const expiry = expiresIn ? Date.now() + expiresIn * 1000 : Date.now() + 60 * 60 * 1000; // default 1h
          localStorage.setItem('ff_token_expiry', String(expiry));
        }
      } catch {}
      return true;
    } catch (err) {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('ff_user');
      localStorage.removeItem('ff_token');
      localStorage.removeItem('ff_token_expiry');
    } catch {}
  };

  // Auto-logout when token expires (best-effort)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const raw = localStorage.getItem('ff_token_expiry');
      if (raw) {
        const expiry = Number(raw);
        const ms = expiry - Date.now();
        if (ms <= 0) {
          logout();
        } else {
          timer = setTimeout(() => logout(), ms);
        }
      }
    } catch {}
    return () => { if (timer) clearTimeout(timer); };
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, loginWithCredentials, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
