import type { Enterprise, EntityType, MonthPoint, Sector } from '../lib/types';
import { SECTORS } from './sectors';
import { GEOS, VILLAGE, FIRST_F, FIRST_M, LAST } from './geo';
import { hashString, mulberry32, noise } from '../lib/prng';
import { addMonths, monthLabel } from '../lib/format';
import { ANCHOR_MONTH, HISTORY_MONTHS, ENTERPRISE_COUNT, RETENTION } from './config';

// Cycle through all 15 sectors so the officer / NABARD dashboards show the full
// rural economy (the deep-modelled six recur first for calibrated headline data).
const SECTOR_KEYS: Sector[] = [
  'dairy', 'poultry', 'food_processing', 'handicrafts', 'rural_retail', 'goat_sheep',
  'fish_farming', 'farm_machinery_rental', 'nursery_horticulture', 'mills',
  'rural_transport', 'beekeeping', 'bamboo_forest', 'shg_enterprise', 'fpo_aggregation',
];
const TYPE_POOL: EntityType[] = ['SHG', 'SHG', 'SHG', 'Individual', 'Individual', 'Individual', 'FPO'];

// Typical per-transaction ticket size (₹) — used only to synthesise a plausible
// count of digital (UPI-proxy) transactions from monthly inflow.
const AVG_TICKET: Record<Sector, number> = {
  dairy: 320, poultry: 1200, food_processing: 850, handicrafts: 1600, rural_retail: 170,
  goat_sheep: 4500, fish_farming: 900, farm_machinery_rental: 1800, nursery_horticulture: 250,
  mills: 700, rural_transport: 1500, beekeeping: 600, bamboo_forest: 500,
  shg_enterprise: 400, fpo_aggregation: 5200,
};
const BASE_BY_TYPE: Record<EntityType, number> = { SHG: 78000, FPO: 460000, Individual: 46000 };

function pick<T>(arr: T[], r: number): T { return arr[Math.min(arr.length - 1, Math.floor(r * arr.length))]; }
function round(n: number, step = 1): number { return Math.round(n / step) * step; }

type Archetype = 'healthy' | 'watch' | 'stress';

function archetypeParams(a: Archetype, r: () => number) {
  switch (a) {
    case 'healthy':
      return { trend: 0.003 + r() * 0.010, costDrift: -0.001 + r() * 0.0015,
        targetDSCR: 1.7 + r() * 0.9, savingsMul: 1.0 + r() * 1.2, shock: 0 };
    case 'watch':
      return { trend: -0.006 + r() * 0.010, costDrift: 0.0015 + r() * 0.004,
        targetDSCR: 1.05 + r() * 0.40, savingsMul: 0.4 + r() * 0.5, shock: r() < 0.4 ? -(0.10 + r() * 0.08) : 0 };
    case 'stress':
      return { trend: -0.028 + r() * 0.014, costDrift: 0.004 + r() * 0.006,
        targetDSCR: 0.55 + r() * 0.38, savingsMul: 0.12 + r() * 0.23, shock: -(0.20 + r() * 0.12) };
  }
}

function makeName(sector: Sector, type: EntityType, geo: { district: string }, r: () => number) {
  const village = pick(VILLAGE, r());
  if (type === 'SHG') {
    return { name: `${village} Mahila ${SECTORS[sector].name} SHG`,
      owner: `${pick(FIRST_F, r())} ${pick(LAST, r())}`, members: 8 + Math.floor(r() * 6) };
  }
  if (type === 'FPO') {
    return { name: `${geo.district} ${SECTORS[sector].name} Producer Co.`,
      owner: `${pick(FIRST_M, r())} ${pick(LAST, r())} (CEO)`, members: 250 + Math.floor(r() * 850) };
  }
  const female = r() > 0.5;
  const first = female ? pick(FIRST_F, r()) : pick(FIRST_M, r());
  return { name: `${first}'s ${SECTORS[sector].name} Unit`, owner: `${first} ${pick(LAST, r())}`, members: 1 };
}

function buildHistory(
  base: number, sector: Sector, p: ReturnType<typeof archetypeParams>,
  startBalance: number, r: () => number,
): MonthPoint[] {
  const prof = SECTORS[sector];
  const startMonth = addMonths(ANCHOR_MONTH, -(HISTORY_MONTHS - 1));
  const points: MonthPoint[] = [];
  let balance = startBalance;
  const shockAt = HISTORY_MONTHS - 3;

  // EMI sized to a target debt service coverage ratio => realistic repayment load.
  const opSurplusApprox = base * (0.94 - prof.inputCostShare);
  const emi = round(Math.max(opSurplusApprox / p.targetDSCR, 0), 100);

  for (let t = 0; t < HISTORY_MONTHS; t++) {
    const month = addMonths(startMonth, t);
    const cal = Number(month.split('-')[1]) - 1;
    const trendMul = Math.pow(1 + p.trend, t);
    let inflow = base * prof.seasonal[cal] * trendMul * (1 + noise(r, prof.volatility));
    if (p.shock && t === shockAt) inflow *= (1 + p.shock);
    inflow = Math.max(inflow, base * 0.15);

    const costShare = prof.inputCostShare * (1 + p.costDrift * t);
    const fixed = base * 0.06;
    const outflow = inflow * costShare * (1 + noise(r, prof.volatility * 0.5)) + fixed;
    const net = inflow - outflow - emi;
    balance += net > 0 ? net * RETENTION : net;
    balance = Math.max(balance, -base * 2);
    const upiTxns = Math.max(0, Math.round((inflow / AVG_TICKET[sector]) * (0.4 + r() * 0.4)));

    points.push({
      month, label: monthLabel(month),
      inflow: round(inflow, 100), outflow: round(outflow, 100), emi,
      net: round(net, 100), balance: round(balance, 100), upiTxns, isForecast: false,
    });
  }
  return points;
}

export function generateEnterprises(): Enterprise[] {
  const list: Enterprise[] = [];
  for (let i = 0; i < ENTERPRISE_COUNT; i++) {
    const id = `ENT-${String(i + 1).padStart(3, '0')}`;
    const r = mulberry32(hashString(id));
    const sector = SECTOR_KEYS[i % SECTOR_KEYS.length];
    const type = pick(TYPE_POOL, r());
    const geo = GEOS[i % GEOS.length];
    const hr = r();
    const archetype: Archetype = hr < 0.42 ? 'healthy' : hr < 0.75 ? 'watch' : 'stress';
    const p = archetypeParams(archetype, r);

    const prof = SECTORS[sector];
    const base = round(BASE_BY_TYPE[type] * (0.6 + r() * 1.1), 500);
    const startBalance = round(base * (1 - prof.inputCostShare) * p.savingsMul, 500);
    const history = buildHistory(base, sector, p, startBalance, r);
    const last = history[history.length - 1];
    const monthlyEmi = last.emi;
    const loanOutstanding = round(monthlyEmi * (18 + r() * 30), 1000);
    const { name, owner, members } = makeName(sector, type, geo, r);

    list.push({
      id, name, owner, type, sector,
      district: geo.district, state: geo.state, members,
      establishedYear: 2015 + Math.floor(r() * 9),
      loanOutstanding, monthlyEmi, savings: Math.max(0, last.balance), history,
    });
  }
  return list;
}
