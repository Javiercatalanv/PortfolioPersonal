'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type SessionApi = {
  /** True once the first session check has come back. */
  ready: boolean;
  /** False when the deployment has no password configured: editing is off entirely. */
  configured: boolean;
  authenticated: boolean;
  signIn: (password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionApi | null>(null);

/**
 * Client mirror of the server session. It holds no secret and grants no access —
 * the cookie does that, and every write endpoint verifies it independently. This
 * only decides what the interface offers to show.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/session', { cache: 'no-store' });
      const data = (await response.json()) as { configured: boolean; authenticated: boolean };
      setConfigured(data.configured);
      setAuthenticated(data.authenticated);
    } catch {
      setConfigured(false);
      setAuthenticated(false);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = useCallback(async (password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        setAuthenticated(true);
        return { ok: true };
      }

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: data.error ?? 'Could not sign in.' };
    } catch {
      return { ok: false, error: 'Network error. Is the server running?' };
    }
  }, []);

  const signOut = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    setAuthenticated(false);
  }, []);

  const value = useMemo<SessionApi>(
    () => ({ ready, configured, authenticated, signIn, signOut }),
    [ready, configured, authenticated, signIn, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionApi {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used inside <SessionProvider>.');
  return context;
}
