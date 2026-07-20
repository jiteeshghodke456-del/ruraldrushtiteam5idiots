import { createContext, useContext, useMemo, useState, ReactNode, useCallback } from 'react';
import type { Enterprise, Assessment } from './types';
import { generateEnterprises } from '../data/generate';
import { assess } from '../engine';

const USER_KEY = 'drishti.userEnterprises';
const MYID_KEY = 'drishti.myId';

function loadUser(): Enterprise[] {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || '[]'); } catch { return []; }
}

interface StoreValue {
  enterprises: Enterprise[];
  assessments: Record<string, Assessment>;
  get: (id: string) => Assessment | undefined;
  addEnterprise: (e: Enterprise) => void;
  myId: string;
  setMyId: (id: string) => void;
}
const StoreCtx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const base = useMemo(() => generateEnterprises(), []);
  const [userEnts, setUserEnts] = useState<Enterprise[]>(() => loadUser());
  const enterprises = useMemo(() => [...userEnts, ...base], [userEnts, base]);
  const assessments = useMemo(() => {
    const map: Record<string, Assessment> = {};
    for (const e of enterprises) map[e.id] = assess(e);
    return map;
  }, [enterprises]);

  const [myId, setMyIdState] = useState<string>(
    () => localStorage.getItem(MYID_KEY) || 'ENT-002',
  );
  const setMyId = useCallback((id: string) => {
    setMyIdState(id); localStorage.setItem(MYID_KEY, id);
  }, []);
  const addEnterprise = useCallback((e: Enterprise) => {
    setUserEnts((prev) => {
      const next = [e, ...prev];
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
    setMyId(e.id);
  }, [setMyId]);
  const get = useCallback((id: string) => assessments[id], [assessments]);

  return (
    <StoreCtx.Provider value={{ enterprises, assessments, get, addEnterprise, myId, setMyId }}>
      {children}
    </StoreCtx.Provider>
  );
}
export function useStore() {
  const v = useContext(StoreCtx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}
