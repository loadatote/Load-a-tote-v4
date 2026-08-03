'use client';

import type { Session, User } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchJson } from '@/lib/clientApi';
import { getSupabaseBrowserClient, isSupabaseBrowserConfigured } from '@/lib/supabaseBrowser';

type AuthContextValue = {
  user: User | null;
  accessToken: string | null;
  isOwner: boolean;
  loading: boolean;
  configured: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function ownerCheck(accessToken: string | null): Promise<boolean> {
  if (!accessToken) return false;
  try {
    const result = await fetchJson<{ isOwner: boolean }>('/api/auth/owner', {}, accessToken);
    return Boolean(result.isOwner);
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseBrowserConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(configured);

  const applySession = useCallback(async (session: Session | null) => {
    const token = session?.access_token || null;
    setUser(session?.user || null);
    setAccessToken(token);
    setIsOwner(await ownerCheck(token));
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    if (!configured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const supabase = getSupabaseBrowserClient();
    const { data } = await supabase.auth.getSession();
    await applySession(data.session);
  }, [applySession, configured]);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    void refresh();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
    });

    return () => listener.subscription.unsubscribe();
  }, [applySession, configured, refresh]);

  const signOut = useCallback(async () => {
    if (configured) await getSupabaseBrowserClient().auth.signOut();
    setUser(null);
    setAccessToken(null);
    setIsOwner(false);
  }, [configured]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, accessToken, isOwner, loading, configured, refresh, signOut }),
    [accessToken, configured, isOwner, loading, refresh, signOut, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
