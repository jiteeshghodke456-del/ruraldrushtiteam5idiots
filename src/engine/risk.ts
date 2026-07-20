import type { Enterprise, Forecast, RiskAssessment, RiskDriver, RiskBand } from '../lib/types';
import { SECTORS } from '../data/sectors';
import { mean, std, slope, clamp } from '../lib/stats';
import { inrCompact, monthName } from '../lib/format';

export function bandOf(score: number): RiskBand {
  return score > 65 ? 'high' : score >= 35 ? 'medium' : 'low';
}

// Composite early-warning score (0-100, higher = riskier) from six weighted
// signals that mirror bank credit-appraisal thinking (DSCR, liquidity buffer,
// trend, volatility) plus rural-specific market & climate exposure.
export function assessRisk(ent: Enterprise, forecast: Forecast): RiskAssessment {
  const prof = SECTORS[ent.sector];
  const emi = ent.monthlyEmi;
  const nets = ent.history.map((h) => h.net);
  const inflows = ent.history.map((h) => h.inflow);

  // 1. Liquidity — projected cash vs a half-month operating buffer.
  const avgOutflow = mean(ent.history.map((h) => h.outflow));
  const buffer = avgOutflow * 0.5;
  const minBal = forecast.minBalance;
  const ratio = minBal / Math.max(buffer, 1);
  const liqSev = minBal < 0 ? 100 : ratio < 0.5 ? 80 : ratio < 1 ? 58 : ratio < 2 ? 32 : 12;

  // 2. Repayment — debt-service coverage ratio on projected surplus.
  const opSurplus = mean(forecast.points.map((p) => p.inflow - p.outflow));
  const dscr = emi > 0 ? opSurplus / emi : 4;
  const dscrSev = dscr < 1 ? 95 : dscr < 1.25 ? 70 : dscr < 1.5 ? 46 : dscr < 2 ? 24 : 10;

  // 3. Trend — direction of deseasonalised sales.
  const tp = forecast.trendPct;
  const trendSev = tp <= -2 ? 85 : tp <= -1 ? 66 : tp < 0 ? 46 : tp < 1 ? 24 : 12;

  // 4. Volatility — coefficient of variation of monthly net.
  const cov = Math.abs(mean(nets)) > 1 ? std(nets) / Math.abs(mean(nets)) : std(nets) / Math.max(mean(inflows), 1);
  const volSev = clamp(cov * 140, 8, 92);

  // 5. Market — rising input-cost share scaled by sector price sensitivity.
  const costShares = ent.history.map((h) => h.outflow / Math.max(h.inflow, 1));
  const costDrift = slope(costShares.slice(-6));
  const marketPressure = clamp(0.5 + costDrift * 40, 0, 1);
  const marketSev = clamp(prof.marketSensitivity * 100 * marketPressure, 6, 90);

  // 6. Climate — share of forecast months in the sector's high-risk window.
  const fcCals = forecast.points.map((p) => Number(p.month.split('-')[1]) - 1);
  const exposedMonths = fcCals.filter((c) => prof.climateMonths.includes(c));
  const exposure = exposedMonths.length / Math.max(forecast.points.length, 1);
  const climateSev = clamp(prof.climateSensitivity * exposure * 160, 4, 88);

  const raw = [
    { key: 'liquidity', label: 'Liquidity', w: 0.24, sev: liqSev,
      detail: `Projected low balance ${inrCompact(minBal)} in ${forecast.minBalanceMonth} vs ${inrCompact(buffer)} safe buffer.` },
    { key: 'repayment', label: 'Repayment (DSCR)', w: 0.24, sev: dscrSev,
      detail: `Debt-service coverage ${dscr.toFixed(2)}× on projected surplus.` },
    { key: 'trend', label: 'Sales trend', w: 0.16, sev: trendSev,
      detail: `Deseasonalised sales trend ${tp > 0 ? '+' : ''}${tp}%/month.` },
    { key: 'volatility', label: 'Income volatility', w: 0.10, sev: volSev,
      detail: `Income coefficient of variation ${cov.toFixed(2)}.` },
    { key: 'market', label: 'Market / input cost', w: 0.12, sev: marketSev,
      detail: `${prof.commodity} — input-cost pressure on margins.` },
    { key: 'climate', label: 'Climate exposure', w: 0.14, sev: climateSev,
      detail: exposedMonths.length ? `${prof.climateNote} Exposed: ${exposedMonths.map(monthName).join(', ')}.` : 'Low climate exposure in forecast window.' },
  ];

  const score = Math.round(raw.reduce((s, d) => s + d.w * d.sev, 0));
  const wsum = raw.reduce((s, d) => s + d.w * d.sev, 0) || 1;
  const drivers: RiskDriver[] = raw
    .map((d) => ({ key: d.key, label: d.label, contribution: Math.round((d.w * d.sev / wsum) * 100), severity: bandOf(d.sev), detail: d.detail }))
    .sort((a, b) => b.contribution - a.contribution);

  const flags: string[] = [];
  if (minBal < 0) flags.push(`Projected cash deficit of ${inrCompact(minBal)} in ${forecast.minBalanceMonth}`);
  else if (liqSev >= 58) flags.push(`Cash dips to ${inrCompact(minBal)} in ${forecast.minBalanceMonth} — thin buffer`);
  if (dscr < 1) flags.push(`Repayments exceed operating surplus (DSCR ${dscr.toFixed(2)}×)`);
  else if (dscr < 1.25) flags.push(`Tight debt-service coverage (DSCR ${dscr.toFixed(2)}×)`);
  if (tp <= -1) flags.push(`Sales declining ~${Math.abs(tp)}%/month`);
  if (volSev >= 62) flags.push(`High income volatility (CoV ${cov.toFixed(2)})`);
  if (marketSev >= 55) flags.push(`${prof.commodity} costs rising — margin squeeze`);
  if (climateSev >= 45 && exposedMonths.length) flags.push(`Weather-shock exposure in ${exposedMonths.map(monthName).join(', ')}`);

  const band = bandOf(score);
  const top = drivers[0];
  const summary = band === 'high'
    ? `High risk — ${top.label.toLowerCase()} is the main driver. ${top.detail}`
    : band === 'medium'
      ? `Watch — early signs in ${top.label.toLowerCase()}. ${top.detail}`
      : `Stable — no material stress signals in the ${forecast.horizon}-month window.`;

  return { score, band, drivers, flags, dscr: Number(dscr.toFixed(2)), summary };
}
