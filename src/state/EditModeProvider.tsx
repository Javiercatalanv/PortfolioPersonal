'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useSession } from './SessionProvider';

type EditModeApi = {
  /** Controls only appear when this is true, which requires a valid session. */
  editing: boolean;
  /** True when a session is needed but absent — the toolbar offers sign-in. */
  needsSignIn: boolean;
  enable: () => void;
  disable: () => void;
  toggle: () => void;
};

const EditModeContext = createContext<EditModeApi | null>(null);

/**
 * Edit mode is gated on the server session, not on a client flag. Turning it on
 * without being signed in is impossible: the write endpoints reject unsigned
 * requests regardless of what the interface is showing.
 */
export function EditModeProvider({ children }: { children: ReactNode }) {
  const { authenticated, configured } = useSession();
  const [requested, setRequested] = useState(false);

  // Signing out mid-session must close the controls immediately.
  useEffect(() => {
    if (!authenticated) setRequested(false);
  }, [authenticated]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'e' && (event.metaKey || event.ctrlKey) && event.shiftKey) {
        event.preventDefault();
        setRequested((value) => !value);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggle = useCallback(() => setRequested((value) => !value), []);

  const api = useMemo<EditModeApi>(
    () => ({
      editing: requested && authenticated,
      needsSignIn: configured && !authenticated,
      enable: () => setRequested(true),
      disable: () => setRequested(false),
      toggle,
    }),
    [requested, authenticated, configured, toggle],
  );

  return <EditModeContext.Provider value={api}>{children}</EditModeContext.Provider>;
}

export function useEditMode(): EditModeApi {
  const context = useContext(EditModeContext);
  if (!context) throw new Error('useEditMode must be used inside <EditModeProvider>.');
  return context;
}
