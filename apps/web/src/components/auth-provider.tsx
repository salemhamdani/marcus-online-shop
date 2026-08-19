'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { apiJson } from '@/lib/api';
import type { PublicUser } from '@/lib/auth';

type AuthContextValue = {
  user: PublicUser | null;
  ready: boolean;
  setUser: (user: PublicUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      const current = await apiJson<PublicUser>('/auth/me');
      setUser(current);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    void refreshUser().finally(() => {
      setReady(true);
    });
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await apiJson('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local state even if the API call fails.
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, setUser, refreshUser, logout }),
    [user, ready, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
