// Real backend via Supabase REST (PostgREST) — no SDK dependency. Activates when
// VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are present; otherwise every call
// no-ops and the app stays local-first (localStorage). All calls are best-effort
// and never throw, so the UI works identically online, offline, or unconfigured.
import type { Enterprise } from '../lib/types';

const ENV = ((import.meta as any).env ?? {}) as Record<string, string | undefined>;
const URL = ENV.VITE_SUPABASE_URL;
const ANON = ENV.VITE_SUPABASE_ANON_KEY;

export function sbEnabled(): boolean {
  return !!(URL && ANON);
}

function baseHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return { apikey: ANON as string, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json', ...extra };
}

async function sbFetch(path: string, init: RequestInit, ms = 7000): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(`${URL}/rest/v1/${path}`, { ...init, signal: ctrl.signal }); }
  finally { clearTimeout(timer); }
}

function toRow(e: Enterprise) {
  return {
    id: e.id, name: e.name, owner: e.owner, type: e.type, sector: e.sector,
    district: e.district, state: e.state, members: e.members, established_year: e.establishedYear,
    loan_outstanding: e.loanOutstanding, monthly_emi: e.monthlyEmi, savings: e.savings,
    history: e.history, user_added: true,
  };
}
function fromRow(r: any): Enterprise {
  return {
    id: r.id, name: r.name, owner: r.owner, type: r.type, sector: r.sector,
    district: r.district, state: r.state, members: r.members, establishedYear: r.established_year,
    loanOutstanding: Number(r.loan_outstanding) || 0, monthlyEmi: Number(r.monthly_emi) || 0,
    savings: Number(r.savings) || 0, history: r.history || [], userAdded: true,
  };
}

/** Upsert an enterprise the user created. Returns true on success. */
export async function sbUpsertEnterprise(e: Enterprise): Promise<boolean> {
  if (!sbEnabled()) return false;
  try {
    const res = await sbFetch('enterprises?on_conflict=id', {
      method: 'POST',
      headers: baseHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify(toRow(e)),
    });
    return res.ok;
  } catch { return false; }
}

/** List all user-created enterprises from the backend. Empty on any failure. */
export async function sbListEnterprises(): Promise<Enterprise[]> {
  if (!sbEnabled()) return [];
  try {
    const res = await sbFetch('enterprises?select=*&order=created_at.desc', { method: 'GET', headers: baseHeaders() });
    if (!res.ok) return [];
    const rows = await res.json();
    return Array.isArray(rows) ? rows.map(fromRow) : [];
  } catch { return []; }
}

/** Upsert the richer KYC captured during onboarding. */
export async function sbUpsertKyc(enterpriseId: string, kyc: Record<string, unknown>): Promise<boolean> {
  if (!sbEnabled()) return false;
  try {
    const res = await sbFetch('kyc?on_conflict=enterprise_id', {
      method: 'POST',
      headers: baseHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({ enterprise_id: enterpriseId, ...kyc }),
    });
    return res.ok;
  } catch { return false; }
}
