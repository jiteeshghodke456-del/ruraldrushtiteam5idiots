import { createContext, useContext, useMemo, useState, ReactNode, useCallback, useEffect } from 'react';
import type { Enterprise, Assessment } from './types';
import { generateEnterprises } from '../data/generate';
import { assess } from '../engine';
import { sbEnabled, sbListEnterprises, sbUpsertEnterprise } from '../services/supabase';

const USER_KEY = 'drishti.userEnterprises';
const MYID_KEY = 'drishti.myId';

function loadUser(): Enterprise[] {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || '[]'); } catch { return []; }
}
function persist(list: Enterprise[]) {
  try { localStorage.setItem(USER_KEY, JSON.stringify(list)); } catch { /* ignore quota */ }
}

interface StoreValue {
  enterprises: Enterprise[];
  assessments: Record<string, Assessment>;
  get: (id: string) => Assessment | undefined;
  addEnterprise: (e: Enterprise) => void;
  myId: string;
  setMyId: (id: string) => void;
  backend: boolean;   // true when a Supabase backend is configured
  syncing: boolean;   // true while loading from the backend
}
const StoreCtx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const base = useMemo(() => generateEnterprises(), []);
  const [userEnts, setUserEnts] = useState<Enterprise[]>(() => loadUser());
  const [syncing, setSyncing] = useState(false);

  // Local-first: on mount, if a backend is configured, pull remote user
  // enterprises and merge them with the local cache (remote wins on id).
  useEffect(() => {
    if (!sbEnabled()) return;
    let alive = true;
    setSyncing(true);
    sbListEnterprises()
      .then((remote) => {
        if (!alive || !remote.length) return;
        setUserEnts((local) => {
          const byId = new Map<string, Enterprise>();
          for (const e of remote) byId.set(e.id, e);
          for (const e of local) if (!byId.has(e.id)) byId.set(e.id, e);
          const merged = [...byId.values()];
          persist(merged);
          return merged;
        });
      })
      .finally(() => { if (alive) setSyncing(false); });
    return () => { alive = false; };
  }, []);

  const enterprises = useMemo(() => [...userEnts, ...base], [userEnts, base]);
  const assessments = useMemo(() => {
    const map: Record<string, Assessment> = {};
    for (const e of enterprises) map[e.id] = assess(e);
    return map;
  }, [enterprises]);

  const [myId, setMyIdState] = useState<string>(() => localStorage.getItem(MYID_KEY) || 'ENT-002');
  const setMyId = useCallback((id: string) => {
    setMyIdState(id); localStorage.setItem(MYID_KEY, id);
  }, []);

  const addEnterprise = useCallback((e: Enterprise) => {
    setUserEnts((prev) => { const next = [e, ...prev]; persist(next); return next; });
    setMyId(e.id);
    if (sbEnabled()) sbUpsertEnterprise(e); // fire-and-forget sync to backend
  }, [setMyId]);

  const get = useCallback((id: string) => assessments[id], [assessments]);

  return (
    <StoreCtx.Provider value={{ enterprises, assessments, get, addEnterprise, myId, setMyId, backend: sbEnabled(), syncing }}>
      {children}
    </StoreCtx.Provider>
  );
}
export function useStore() {
  const v = useContext(StoreCtx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}
