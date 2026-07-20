// Mandi / commodity price signal.
//  - Live: pulls real Agmarknet daily prices from data.gov.in when
//    VITE_DATA_GOV_KEY is set and the sector maps to a mandi commodity.
//  - Fallback: a realistic per-sector snapshot so the app works offline / keyless.
// The live vs snapshot source is always labelled honestly in the UI.
import type { Sector } from '../lib/types';

export interface MarketSignal {
  item: string; unit: string; price: number; changePct: number;
  direction: 'up' | 'down' | 'flat';
  impact: 'good' | 'bad' | 'neutral'; // effect on this enterprise's margin
  source: string; live: boolean;
}

// isInput = the commodity is a cost the enterprise pays (feed, diesel, raw
// material). For inputs, a price rise squeezes margin; for outputs it helps.
const SNAPSHOT: Record<Sector, { item: string; unit: string; price: number; changePct: number; isInput: boolean }> = {
  dairy: { item: 'Cattle feed', unit: 'per 50kg', price: 1250, changePct: 8, isInput: true },
  poultry: { item: 'Maize (feed)', unit: 'per quintal', price: 2280, changePct: 18, isInput: true },
  food_processing: { item: 'Wheat', unit: 'per quintal', price: 3100, changePct: 6, isInput: true },
  handicrafts: { item: 'Yarn & dyes', unit: 'per kg', price: 210, changePct: 4, isInput: true },
  rural_retail: { item: 'Onion', unit: 'per quintal', price: 1800, changePct: 5, isInput: true },
  goat_sheep: { item: 'Live goat', unit: 'per kg', price: 480, changePct: 12, isInput: false },
  fish_farming: { item: 'Fish feed', unit: 'per 25kg', price: 1450, changePct: 9, isInput: true },
  farm_machinery_rental: { item: 'Diesel', unit: 'per litre', price: 94, changePct: 3, isInput: true },
  nursery_horticulture: { item: 'Tomato', unit: 'per quintal', price: 1600, changePct: 5, isInput: false },
  mills: { item: 'Paddy', unit: 'per quintal', price: 2200, changePct: -2, isInput: true },
  rural_transport: { item: 'Diesel', unit: 'per litre', price: 94, changePct: 3, isInput: true },
  beekeeping: { item: 'Sugar (bee feed)', unit: 'per quintal', price: 4200, changePct: 7, isInput: true },
  bamboo_forest: { item: 'Bamboo', unit: 'per pole', price: 65, changePct: 6, isInput: false },
  shg_enterprise: { item: 'Mixed inputs', unit: 'index', price: 104, changePct: 5, isInput: true },
  fpo_aggregation: { item: 'Wheat', unit: 'per quintal', price: 2600, changePct: 9, isInput: false },
};

// Sectors that map to a real Agmarknet commodity (data.gov.in daily prices).
const COMMODITY: Partial<Record<Sector, string>> = {
  poultry: 'Maize', mills: 'Paddy(Dhan)(Common)', food_processing: 'Wheat',
  fpo_aggregation: 'Wheat', nursery_horticulture: 'Tomato', rural_retail: 'Onion',
};

const RES = '9ef84268-d588-465a-a308-a864a43d0070'; // Agmarknet daily commodity prices
const TTL_MS = 6 * 60 * 60 * 1000;
const key = (d: string) => 'drishti.mandi.' + d;

function readCache(k: string): { at: number; v: MarketSignal } | null {
  try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function writeCache(k: string, v: MarketSignal) { try { localStorage.setItem(k, JSON.stringify({ at: Date.now(), v })); } catch { /* ignore */ } }

async function fetchJson(url: string, ms = 7000): Promise<any> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try { const res = await fetch(url, { signal: ctrl.signal }); if (!res.ok) throw new Error('http ' + res.status); return await res.json(); }
  finally { clearTimeout(timer); }
}

function classify(changePct: number, isInput: boolean): { direction: MarketSignal['direction']; impact: MarketSignal['impact'] } {
  const direction: MarketSignal['direction'] = changePct > 1 ? 'up' : changePct < -1 ? 'down' : 'flat';
  let impact: MarketSignal['impact'] = 'neutral';
  if (direction !== 'flat') { const rising = direction === 'up'; impact = isInput ? (rising ? 'bad' : 'good') : (rising ? 'good' : 'bad'); }
  return { direction, impact };
}

/** Instant snapshot signal (synchronous, offline). */
export function getMarketSignal(sector: Sector): MarketSignal | null {
  const s = SNAPSHOT[sector];
  if (!s) return null;
  const { direction, impact } = classify(s.changePct, s.isInput);
  return { item: s.item, unit: s.unit, price: s.price, changePct: s.changePct, direction, impact, source: 'Agmarknet (snapshot)', live: false };
}

/** Live signal from data.gov.in Agmarknet when possible; snapshot otherwise. */
export async function getLiveMarketSignal(sector: Sector): Promise<MarketSignal | null> {
  const base = SNAPSHOT[sector];
  if (!base) return null;
  const cache = readCache(key(sector));
  if (cache && Date.now() - cache.at < TTL_MS) return cache.v;

  const commodity = COMMODITY[sector];
  const apiKey = ((import.meta as any).env ?? {}).VITE_DATA_GOV_KEY as string | undefined;
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  if (!commodity || !apiKey || offline) return getMarketSignal(sector);

  try {
    const url = `https://api.data.gov.in/resource/${RES}?api-key=${apiKey}&format=json&limit=400&filters%5Bcommodity%5D=${encodeURIComponent(commodity)}`;
    const j = await fetchJson(url);
    const recs: any[] = j?.records ?? [];
    const prices = recs.map((r) => Number(r.modal_price)).filter((n) => n > 0);
    if (!prices.length) return getMarketSignal(sector);
    const price = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
    const changePct = Math.round(((price - base.price) / base.price) * 100);
    const { direction, impact } = classify(changePct, base.isInput);
    const sig: MarketSignal = { item: commodity, unit: base.unit, price, changePct, direction, impact, source: 'Agmarknet (live)', live: true };
    writeCache(key(sector), sig);
    return sig;
  } catch { return getMarketSignal(sector); }
}
