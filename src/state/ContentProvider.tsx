'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { collections } from '@/content/collections';
import { defaultContent } from '@/content/defaults';
import type { CollectionKey, SingletonKey, SiteContent, StoredContent } from '@/content/types';
import { createId } from '@/lib/id';
import { clearRecovery, readRecovery, writeRecovery } from '@/lib/storage';
import { useSession } from './SessionProvider';

type Action =
  | { type: 'hydrate'; content: SiteContent }
  | { type: 'setSingleton'; section: SingletonKey; values: Record<string, unknown> }
  | { type: 'addItem'; collection: CollectionKey; values: Record<string, unknown> }
  | { type: 'insertItem'; collection: CollectionKey; item: { id: string }; index: number }
  | { type: 'updateItem'; collection: CollectionKey; id: string; values: Record<string, unknown> }
  | { type: 'removeItem'; collection: CollectionKey; id: string }
  | { type: 'moveItem'; collection: CollectionKey; id: string; direction: -1 | 1 }
  | { type: 'reset' };

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function reducer(state: SiteContent, action: Action): SiteContent {
  switch (action.type) {
    case 'hydrate':
      return action.content;

    case 'reset':
      return structuredClone(defaultContent);

    case 'setSingleton':
      return { ...state, [action.section]: { ...state[action.section], ...action.values } };

    case 'addItem': {
      const list = state[action.collection] as Array<{ id: string }>;
      const item = { ...action.values, id: createId(action.collection) } as (typeof list)[number];
      return { ...state, [action.collection]: [...list, item] };
    }

    case 'insertItem': {
      const list = state[action.collection] as Array<{ id: string }>;
      const next = [...list];
      next.splice(Math.min(Math.max(action.index, 0), next.length), 0, action.item);
      return { ...state, [action.collection]: next };
    }

    case 'updateItem': {
      const list = state[action.collection] as Array<{ id: string }>;
      return {
        ...state,
        [action.collection]: list.map((item) =>
          item.id === action.id ? { ...item, ...action.values, id: item.id } : item,
        ),
      };
    }

    case 'removeItem': {
      const list = state[action.collection] as Array<{ id: string }>;
      return { ...state, [action.collection]: list.filter((item) => item.id !== action.id) };
    }

    case 'moveItem': {
      const list = state[action.collection] as Array<{ id: string }>;
      const index = list.findIndex((item) => item.id === action.id);
      if (index === -1) return state;
      return { ...state, [action.collection]: move(list, index, index + action.direction) };
    }

    default:
      return state;
  }
}

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

type ContentApi = {
  content: SiteContent;
  loaded: boolean;
  saveState: SaveState;
  saveError: string | null;
  /** True when a failed save left work in the browser's recovery slot. */
  hasRecovery: boolean;
  updateSingleton: (section: SingletonKey, values: Record<string, unknown>) => void;
  addItem: (collection: CollectionKey, values: Record<string, unknown>) => void;
  updateItem: (collection: CollectionKey, id: string, values: Record<string, unknown>) => void;
  removeItem: (collection: CollectionKey, id: string) => void;
  restoreItem: (collection: CollectionKey, item: { id: string }, index: number) => void;
  moveItem: (collection: CollectionKey, id: string, direction: -1 | 1) => void;
  addBlankItem: (collection: CollectionKey) => void;
  resetContent: () => void;
  importContent: (raw: string) => { ok: boolean; message: string };
  saveNow: () => Promise<void>;
  recoverDraft: () => void;
  discardRecovery: () => void;
};

const ContentContext = createContext<ContentApi | null>(null);

/** How long to wait after the last keystroke before persisting. */
const SAVE_DEBOUNCE_MS = 700;

/**
 * Content state, persisted on the server.
 *
 * The server is the single source of truth: content is loaded from
 * /api/content on mount and written back through an authenticated PUT. That is
 * what makes edits survive a reload, a restart, a different browser and a
 * different device — none of which localStorage can do.
 *
 * localStorage now has one narrow job: if a save fails, the pending content is
 * parked there so the work is not lost, and the Studio offers to retry.
 */
export function ContentProvider({ children }: { children: ReactNode }) {
  const { authenticated } = useSession();
  const [content, dispatch] = useReducer(reducer, defaultContent);
  const [loaded, setLoaded] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hasRecovery, setHasRecovery] = useState(false);

  const timer = useRef<number | null>(null);
  const latest = useRef(content);
  const dirty = useRef(false);
  latest.current = content;

  // Load the stored content. Until this resolves the page shows the committed
  // defaults, so there is never a blank flash.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch('/api/content', { cache: 'no-store' });
        if (!response.ok) throw new Error(String(response.status));
        const payload = (await response.json()) as StoredContent;
        if (!cancelled && payload?.content) dispatch({ type: 'hydrate', content: payload.content });
      } catch {
        // Keep the defaults already on screen.
      } finally {
        if (!cancelled) {
          setLoaded(true);
          setHasRecovery(readRecovery() !== null);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(async () => {
    if (!authenticated) return;

    const snapshot = latest.current;
    setSaveState('saving');
    setSaveError(null);

    try {
      const response = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: snapshot }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `Save failed (${response.status}).`);
      }

      dirty.current = false;
      clearRecovery();
      setHasRecovery(false);
      setSaveState('saved');
    } catch (error) {
      // Park the work locally so a network blip cannot destroy it.
      writeRecovery(snapshot);
      setHasRecovery(true);
      setSaveError(error instanceof Error ? error.message : 'Save failed.');
      setSaveState('error');
    }
  }, [authenticated]);

  /** Debounced autosave: one request per burst of edits, not one per keystroke. */
  const schedule = useCallback(() => {
    dirty.current = true;
    if (!authenticated) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      void persist();
    }, SAVE_DEBOUNCE_MS);
  }, [authenticated, persist]);

  // Flush a pending save if the tab is closed or hidden mid-edit.
  useEffect(() => {
    const flush = () => {
      if (!dirty.current || !authenticated) return;
      if (timer.current) window.clearTimeout(timer.current);
      writeRecovery(latest.current);
      void persist();
    };

    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush();
    });
    return () => window.removeEventListener('pagehide', flush);
  }, [authenticated, persist]);

  const api = useMemo<ContentApi>(() => {
    const mutate = (action: Action) => {
      dispatch(action);
      schedule();
    };

    return {
      content,
      loaded,
      saveState,
      saveError,
      hasRecovery,
      updateSingleton: (section, values) => mutate({ type: 'setSingleton', section, values }),
      addItem: (collection, values) => mutate({ type: 'addItem', collection, values }),
      updateItem: (collection, id, values) => mutate({ type: 'updateItem', collection, id, values }),
      removeItem: (collection, id) => mutate({ type: 'removeItem', collection, id }),
      restoreItem: (collection, item, index) => mutate({ type: 'insertItem', collection, item, index }),
      moveItem: (collection, id, direction) => mutate({ type: 'moveItem', collection, id, direction }),
      addBlankItem: (collection) =>
        mutate({ type: 'addItem', collection, values: collections[collection].blank() }),
      resetContent: () => mutate({ type: 'reset' }),
      importContent: (raw) => {
        try {
          const parsed = JSON.parse(raw) as Partial<SiteContent>;
          if (!parsed || typeof parsed !== 'object' || !('identity' in parsed)) {
            return { ok: false, message: 'That file does not look like portfolio content.' };
          }
          mutate({ type: 'hydrate', content: { ...defaultContent, ...parsed } as SiteContent });
          return { ok: true, message: 'Content imported and saved.' };
        } catch {
          return { ok: false, message: 'That file is not valid JSON.' };
        }
      },
      saveNow: persist,
      recoverDraft: () => {
        const recovered = readRecovery();
        if (recovered) mutate({ type: 'hydrate', content: recovered });
      },
      discardRecovery: () => {
        clearRecovery();
        setHasRecovery(false);
      },
    };
  }, [content, loaded, saveState, saveError, hasRecovery, schedule, persist]);

  return <ContentContext.Provider value={api}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentApi {
  const context = useContext(ContentContext);
  if (!context) throw new Error('useContent must be used inside <ContentProvider>.');
  return context;
}
