import type { Enterprise, Forecast, MonthPoint } from '../lib/types';
import { SECTORS } from '../data/sectors';
import { ANCHOR_MONTH, FORECAST_HORIZON, RETENTION } from '../data/config';
import { addMonths, monthLabel } from '../lib/format';
import { mean, std, slope, clamp } from '../lib/stats';

// Explainable forecast: deseasonalise -> level + linear trend -> re-apply
// seasonality with exogenous market (input cost drift) & climate adjustments.
// Chosen over a black box because field officers must trust & explain the number.
export function forecastCashFlow(ent: Enterprise, horizon = FORECAST_HORIZON): Forecast {
  const prof = SECTORS[ent.sector];
  const hist = ent.history;
  const n = hist.length;

  const deseason = hist.map((h) => {
    const cal = Number(h.month.split('-')[1]) - 1;
    return h.inflow / prof.seasonal[cal];
  });

  const recent = deseason.slice(-9);
  const level = mean(deseason.slice(-6));
  const trend = slope(recent);

  const costShares = hist.map((h) => h.outflow / Math.max(h.inflow, 1));
  const recentCostShare = clamp(mean(costShares.slice(-4)), 0.2, 0.95);
  const costDrift = slope(costShares.slice(-6));
  const fixedCost = Math.max(0, mean(hist.slice(-4).map((h) => h.outflow - h.inflow * recentCostShare)));

  const netStd = std(hist.map((h) => h.net));
  const emi = ent.monthlyEmi;

  let balance = hist[n - 1].balance;
  const points: MonthPoint[] = [];

  for (let h = 1; h <= horizon; h++) {
    const month = addMonths(ANCHOR_MONTH, h);
    const cal = Number(month.split('-')[1]) - 1;
    const base = Math.max(level + trend * h, level * 0.15);
    const climateDrag = prof.climateMonths.includes(cal) ? prof.climateSensitivity * 0.12 : 0;
    const inflow = base * prof.seasonal[cal] * (1 - climateDrag);
    const costShare = clamp(recentCostShare + costDrift * h, 0.2, 0.96);
    const outflow = inflow * costShare + fixedCost;
    const net = inflow - outflow - emi;
    balance += net > 0 ? net * RETENTION : net;

    const band = netStd * Math.sqrt(h) * 1.64;
    points.push({
      month, label: monthLabel(month),
      inflow: Math.round(inflow), outflow: Math.round(outflow), emi: Math.round(emi),
      net: Math.round(net), balance: Math.round(balance), upiTxns: 0, isForecast: true,
      lower: Math.round(balance - band), upper: Math.round(balance + band),
    });
  }

  const minPoint = points.reduce((m, p) => (p.balance < m.balance ? p : m), points[0]);
  const trendPct = level ? (trend / level) * 100 : 0;
  const trendClass: Forecast['trend'] = trendPct > 0.5 ? 'improving' : trendPct < -0.5 ? 'declining' : 'stable';

  return {
    horizon, points,
    expectedNetMonthly: Math.round(mean(points.map((p) => p.net))),
    minBalance: minPoint.balance, minBalanceMonth: minPoint.label,
    trend: trendClass, trendPct: Number(trendPct.toFixed(1)),
  };
}
