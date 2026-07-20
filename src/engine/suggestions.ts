import type { Enterprise, Forecast, RiskAssessment, CreditReadiness, Suggestion, RiskDriver } from '../lib/types';
import { SECTORS } from '../data/sectors';
import { inrCompact } from '../lib/format';

// Plain-language, sector-aware actions — the "actionable insights" the problem
// statement asks for, mapped from the triggered risk drivers.
export function buildSuggestions(
  ent: Enterprise, forecast: Forecast, risk: RiskAssessment, credit: CreditReadiness,
): Suggestion[] {
  const prof = SECTORS[ent.sector];
  const byKey: Record<string, RiskDriver> = Object.fromEntries(risk.drivers.map((d) => [d.key, d]));
  const out: Suggestion[] = [];

  if (byKey.liquidity && byKey.liquidity.severity !== 'low') {
    out.push({
      id: 'liq', tag: 'liquidity', urgency: forecast.minBalance < 0 ? 'high' : 'medium',
      title: 'Build a cash buffer before the lean month',
      detail: `Cash is projected to dip to ${inrCompact(forecast.minBalance)} in ${forecast.minBalanceMonth}. Set aside a buffer now, or arrange a NABARD-linked cash-credit / working-capital limit to bridge it.`,
    });
  }
  if (risk.dscr < 1.25) {
    out.push({
      id: 'dscr', tag: 'credit', urgency: risk.dscr < 1 ? 'high' : 'medium',
      title: risk.dscr < 1 ? 'Restructure the loan — repayment exceeds surplus' : 'Ease repayment pressure',
      detail: `Debt service coverage is ${risk.dscr.toFixed(2)}×. Consider extending the tenure or aligning EMIs to your harvest / festival income months so repayments land when cash is strongest.`,
    });
  }
  if (byKey.market && byKey.market.severity !== 'low') {
    out.push({
      id: 'market', tag: 'market', urgency: 'medium',
      title: `Hedge rising ${prof.commodity.toLowerCase()} costs`,
      detail: `Input costs are trending up and squeezing margins. Bulk-buy during low-price windows, or aggregate procurement through your FPO / SHG federation to negotiate better rates.`,
    });
  }
  if (byKey.climate && byKey.climate.severity !== 'low') {
    out.push({
      id: 'climate', tag: 'climate', urgency: 'medium',
      title: 'Prepare for the weather-risk window',
      detail: `${prof.climateNote} Take insurance cover (PMFBY / livestock) and stock key inputs ahead of the risk months to avoid a shock to income.`,
    });
  }
  if (forecast.trend === 'declining') {
    out.push({
      id: 'trend', tag: 'operations', urgency: 'medium',
      title: 'Reverse the sales slide',
      detail: `Sales are trending down ~${Math.abs(forecast.trendPct)}%/month. Diversify buyers and list your produce on ONDC / the local mandi to widen demand beyond a single channel.`,
    });
  }
  if (credit.score >= 65 && credit.eligibleLoan > 0) {
    out.push({
      id: 'grow', tag: 'growth', urgency: 'low',
      title: `You may qualify for ~${inrCompact(credit.eligibleLoan)} more credit`,
      detail: `${credit.rationale} Approach your bank or SHG–bank linkage to fund expansion, equipment or technology adoption.`,
    });
  }

  const order = { high: 0, medium: 1, low: 2 } as const;
  return out.sort((a, b) => order[a.urgency] - order[b.urgency]).slice(0, 4);
}
