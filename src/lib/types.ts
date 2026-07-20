// ---------------------------------------------------------------------------
// Drishti domain model
// ---------------------------------------------------------------------------

// 15 rural micro-enterprise sectors. The first six are modelled in depth
// (calibrated seasonality/sensitivities); the rest use a documented template.
export type Sector =
  | 'dairy'
  | 'poultry'
  | 'food_processing'
  | 'handicrafts'
  | 'rural_retail'
  | 'goat_sheep'
  | 'fish_farming'
  | 'farm_machinery_rental'
  | 'nursery_horticulture'
  | 'mills'
  | 'rural_transport'
  | 'beekeeping'
  | 'bamboo_forest'
  | 'shg_enterprise'
  | 'fpo_aggregation';

export type EntityType = 'SHG' | 'FPO' | 'Individual';

export type RiskBand = 'low' | 'medium' | 'high';

/** One month of cash flow data — actual (history) or projected (forecast). */
export interface MonthPoint {
  month: string;        // 'YYYY-MM'
  label: string;        // 'Aug 25'
  inflow: number;       // gross inflows incl. UPI-proxy sales (₹)
  outflow: number;      // input/operating costs (₹)
  emi: number;          // loan repayment due (₹)
  net: number;          // inflow - outflow - emi
  balance: number;      // running cash balance (₹)
  upiTxns: number;      // count of digital (UPI-proxy) transactions
  isForecast: boolean;
  lower?: number;       // forecast confidence band — lower balance
  upper?: number;       // forecast confidence band — upper balance
}

export interface Enterprise {
  id: string;
  name: string;
  owner: string;
  type: EntityType;
  sector: Sector;
  district: string;
  state: string;
  members: number;        // 1 for individuals; group size for SHG/FPO
  establishedYear: number;
  loanOutstanding: number;
  monthlyEmi: number;
  savings: number;        // current cash/savings balance (₹)
  history: MonthPoint[];  // trailing actuals
  userAdded?: boolean;    // created via the data-entry form
}

export interface Forecast {
  horizon: number;
  points: MonthPoint[];
  expectedNetMonthly: number;
  minBalance: number;
  minBalanceMonth: string;
  trend: 'improving' | 'stable' | 'declining';
  trendPct: number;       // month-on-month change in net, %
}

export interface RiskDriver {
  key: string;
  label: string;
  contribution: number;   // 0-100 share of the composite score
  severity: RiskBand;
  detail: string;
}

export interface RiskAssessment {
  score: number;          // 0-100, higher = riskier
  band: RiskBand;
  drivers: RiskDriver[];
  flags: string[];        // triggered early warning signals
  dscr: number;           // debt service coverage ratio
  summary: string;
}

/** Turns cash flow strength into a bank-facing credit signal (NABARD value #1/#2). */
export interface CreditReadiness {
  score: number;              // 0-100, higher = more credit-ready
  band: RiskBand;             // low/medium/high readiness (reuse band scale)
  headroom: number;           // additional monthly EMI the enterprise can service (₹)
  eligibleLoan: number;       // indicative additional term loan supportable (₹)
  rationale: string;
}

export interface Suggestion {
  id: string;
  title: string;
  detail: string;
  urgency: RiskBand;
  tag: 'liquidity' | 'credit' | 'market' | 'climate' | 'growth' | 'operations';
}

/** Full computed bundle for one enterprise. */
export interface Assessment {
  enterprise: Enterprise;
  forecast: Forecast;
  risk: RiskAssessment;
  credit: CreditReadiness;
  suggestions: Suggestion[];
}
