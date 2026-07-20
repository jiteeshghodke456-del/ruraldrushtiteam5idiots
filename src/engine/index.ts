import type { Enterprise, Assessment } from '../lib/types';
import { forecastCashFlow } from './forecast';
import { assessRisk } from './risk';
import { assessCredit } from './credit';
import { buildSuggestions } from './suggestions';

/** Full pipeline for one enterprise: forecast -> risk -> credit -> suggestions. */
export function assess(ent: Enterprise): Assessment {
  const forecast = forecastCashFlow(ent);
  const risk = assessRisk(ent, forecast);
  const credit = assessCredit(ent, forecast, risk);
  const suggestions = buildSuggestions(ent, forecast, risk, credit);
  return { enterprise: ent, forecast, risk, credit, suggestions };
}

export { forecastCashFlow } from './forecast';
export { assessRisk, bandOf } from './risk';
export { assessCredit } from './credit';
export { buildSuggestions } from './suggestions';
