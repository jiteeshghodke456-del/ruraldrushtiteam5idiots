// Fixed time anchors so the simulated dataset and forecasts are stable.
export const ANCHOR_MONTH = '2026-06';  // last actual month in history
export const HISTORY_MONTHS = 15;        // trailing actuals per enterprise
export const FORECAST_HORIZON = 6;       // months projected forward (3-6 mo brief)
export const ENTERPRISE_COUNT = 54;
// Share of positive monthly surplus retained as business cash; the rest models
// household drawings — realistic for rural micro-enterprises and keeps balances
// (and therefore liquidity risk) in a believable range.
export const RETENTION = 0.4;
