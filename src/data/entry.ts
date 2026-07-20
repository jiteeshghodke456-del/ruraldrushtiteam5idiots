import type { Enterprise, EntityType, MonthPoint, Sector } from '../lib/types';
import { SECTORS } from './sectors';
import { mulberry32, hashString, noise } from '../lib/prng';
import { addMonths, monthLabel } from '../lib/format';
import { ANCHOR_MONTH, HISTORY_MONTHS, RETENTION } from './config';

export interface EntryInput {
  name: string; owner: string; type: EntityType; sector: Sector;
  district: string; state: string;
  monthlyIncome: number; monthlyExpense: number;
  savings: number; loanOutstanding: number; monthlyEmi: number;
}

// Synthesises a plausible 15-month history around the entered averages, using
// the sector's seasonality, so the forecast/risk engine has enough signal.
export function enterpriseFromEntry(input: EntryInput, id: string): Enterprise {
  const prof = SECTORS[input.sector];
  const r = mulberry32(hashString(id + input.name));
  const avgSeasonal = prof.seasonal.reduce((a, b) => a + b, 0) / 12;
  const base = input.monthlyIncome / avgSeasonal;
  const costShare = Math.min(0.96, Math.max(0.2, input.monthlyExpense / Math.max(input.monthlyIncome, 1)));
  const emi = input.monthlyEmi;

  const startMonth = addMonths(ANCHOR_MONTH, -(HISTORY_MONTHS - 1));
  const points: MonthPoint[] = [];
  let balance = Math.max(0, input.savings - Math.round(input.monthlyIncome * 0.3));
  for (let t = 0; t < HISTORY_MONTHS; t++) {
    const month = addMonths(startMonth, t);
    const cal = Number(month.split('-')[1]) - 1;
    const inflow = Math.max(base * 0.15, base * prof.seasonal[cal] * (1 + noise(r, prof.volatility)));
    const outflow = inflow * costShare * (1 + noise(r, prof.volatility * 0.4));
    const net = inflow - outflow - emi;
    balance += net > 0 ? net * RETENTION : net;
    points.push({
      month, label: monthLabel(month),
      inflow: Math.round(inflow), outflow: Math.round(outflow), emi: Math.round(emi),
      net: Math.round(net), balance: Math.round(balance),
      upiTxns: Math.round(inflow / 400 * (0.4 + r() * 0.4)), isForecast: false,
    });
  }
  // anchor the latest balance to the user's stated savings
  points[points.length - 1].balance = Math.round(input.savings);

  return {
    id, name: input.name, owner: input.owner, type: input.type, sector: input.sector,
    district: input.district, state: input.state, members: input.type === 'Individual' ? 1 : 12,
    establishedYear: 2020, loanOutstanding: input.loanOutstanding, monthlyEmi: emi,
    savings: input.savings, history: points, userAdded: true,
  };
}
