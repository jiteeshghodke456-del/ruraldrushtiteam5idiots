import type { Enterprise, Forecast, RiskAssessment, CreditReadiness } from '../lib/types';
import { mean, std, clamp } from '../lib/stats';
import { inrCompact } from '../lib/format';

// Turns cash-flow strength into a bank-facing credit signal — the bridge from
// "monitoring" to NABARD's goal of *enhanced credit flow* to rural enterprises.
export function assessCredit(ent: Enterprise, forecast: Forecast, risk: RiskAssessment): CreditReadiness {
  const emi = ent.monthlyEmi;
  const surplus = forecast.expectedNetMonthly; // monthly net after existing EMI
  const nets = ent.history.map((h) => h.net);
  const cov = Math.abs(mean(nets)) > 1 ? std(nets) / Math.abs(mean(nets)) : 1;

  // Prudent: only half of positive free surplus is assumed available for new EMI.
  const headroom = Math.max(0, surplus * 0.5);
  // Annuity factor ~ PV of ₹1/month over 36 months at ~12% p.a.
  const eligibleLoan = Math.round((headroom * 30) / 1000) * 1000;

  const stability = clamp(1 - cov, 0, 1);
  const trendScore = clamp((forecast.trendPct + 2) / 4, 0, 1);
  const dscrScore = clamp((risk.dscr - 0.8) / (2.2 - 0.8), 0, 1);
  const surplusScore = surplus > 0 ? clamp(surplus / (emi * 1.5 + 1), 0, 1) : 0;
  const score = Math.round(100 * (0.30 * dscrScore + 0.25 * surplusScore + 0.25 * stability + 0.20 * trendScore));
  const band = score >= 65 ? 'low' : score >= 40 ? 'medium' : 'high';

  const rationale = score >= 65
    ? `Consistent surplus and ${risk.dscr.toFixed(2)}× coverage — supports about ${inrCompact(eligibleLoan)} of additional term credit.`
    : score >= 40
      ? `Serviceable but thin — coverage ${risk.dscr.toFixed(2)}×. Credit feasible with monitoring or a guarantee.`
      : `Repayment capacity currently weak (coverage ${risk.dscr.toFixed(2)}×). Stabilise cash flow before new credit.`;

  return { score, band, headroom: Math.round(headroom), eligibleLoan, rationale };
}
