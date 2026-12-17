import { createContext, useContext, useState, type ReactNode } from 'react';
import { apiPost } from '../lib/api';

export type PortalType =
  | 'super-admin'
  | 'admin'
  | 'doctor'
  | 'psychologist'
  | 'nurse'
  | 'pharmacist'
  | 'receptionist'
  | 'patient';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  portal: PortalType;
  role: string;
  institutionId: string;
  hospital: string;
  hospitalSlug: string;
  accessToken?: string;
}

interface AuthContextValue {
  sessions: Partial<Record<PortalType, AuthUser>>;
  login: (params: {
    email: string;
    password: string;
    portal: PortalType;
    hospitalSlug: string;
  }) => Promise<AuthUser>;
  logout: (portal: PortalType) => void;
}

const STORAGE_KEY = 'nexi_portal_sessions';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<Partial<Record<PortalType, AuthUser>>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Partial<Record<PortalType, AuthUser>>) : {};
    } catch {
      return {};
    }
  });

  async function login(params: {
    email: string;
    password: string;
    portal: PortalType;
    hospitalSlug: string;
  }): Promise<AuthUser> {
    const res = await apiPost<{
      statusCode?: number;
      message?: string;
      data?: { accessToken?: string; user: AuthUser };
    }>('/api/auth/login', params);

    if (!res.data?.user) {
      throw new Error(res.message ?? 'Invalid credentials');
    }

    const userWithToken: AuthUser = {
      ...res.data.user,
      accessToken: res.data.accessToken,
    };

    const next = { ...sessions, [params.portal]: userWithToken };
    setSessions(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (res.data.accessToken) {
      localStorage.setItem('nexi_active_token', res.data.accessToken);
    }
    return userWithToken;
  }

  function logout(portal: PortalType) {
    const next = { ...sessions };
    delete next[portal];
    setSessions(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  return (
    <AuthContext.Provider value={{ sessions, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
