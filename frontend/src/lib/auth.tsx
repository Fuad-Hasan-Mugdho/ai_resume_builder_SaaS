'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { api } from './api';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  emailVerified: boolean;
  hasPassword: boolean;
  googleLinked: boolean;
  createdAt: string;
};

export type PublicConfig = { price: number; accessDays: number; paymentNumber: string; paymentNumbers?: Partial<Record<'BKASH' | 'NAGAD', string>>; googleEnabled: boolean; emailEnabled: boolean; autoVerify?: boolean };

type AuthState = {
  user: User | null;
  loading: boolean;
  config: PublicConfig;
  setUser: (user: User | null) => void;
  refresh: () => Promise<User | null>;
  logout: () => Promise<void>;
};

const DEFAULT_CONFIG: PublicConfig = { price: 20, accessDays: 7, paymentNumber: '', googleEnabled: false, emailEnabled: false };
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<PublicConfig>(DEFAULT_CONFIG);
  const router = useRouter();

  const refresh = useCallback(async () => {
    try {
      const response = await api.get<User>('/auth/me');
      setUser(response.data);
      return response.data;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    api.get<PublicConfig>('/config').then((response) => setConfig(response.data)).catch(() => undefined);
  }, [refresh]);

  const logout = useCallback(async () => {
    await api.post('/auth/logout').catch(() => undefined);
    setUser(null);
    router.push('/auth/login');
    router.refresh();
  }, [router]);

  const value = useMemo(() => ({ user, loading, config, setUser, refresh, logout }), [user, loading, config, refresh, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

/** Redirects to login when the session is missing; returns the signed-in user once known. */
export function useRequireUser(role?: 'ADMIN') {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/auth/login?next=${encodeURIComponent(pathname)}`);
    else if (role && user.role !== role) router.replace('/dashboard');
  }, [loading, user, role, router, pathname]);
  return loading || !user || (role && user.role !== role) ? null : user;
}
