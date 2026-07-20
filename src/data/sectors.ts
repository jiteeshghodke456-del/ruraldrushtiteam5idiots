import type { Sector } from '../lib/types';

export interface SectorProfile {
  key: Sector;
  name: string;
  emoji: string;
  color: string;              // hex for charts/badges
  commodity: string;          // key input/output commodity
  /** Calendar-month demand multipliers, Jan(0) .. Dec(11). Research-informed. */
  seasonal: number[];
  inputCostShare: number;     // typical operating cost as fraction of inflow
  volatility: number;         // income coefficient-of-variation driver
  climateSensitivity: number; // 0-1 exposure to weather shocks
  marketSensitivity: number;  // 0-1 exposure to commodity price swings
  climateMonths: number[];    // calendar months (0-11) of elevated climate risk
  climateNote: string;
  /** True = generic starter profile pending field calibration (see docs/backlog.md). */
  template?: boolean;
}

// The first six sectors are calibrated in depth; the remaining nine use a
// reasonable generic template (flagged `template`) that still gives the engine
// realistic seasonality/sensitivity signal. Calibration is tracked in the backlog.
//  - dairy: summer heat-stress dip (Apr-Jun), festival bump (Oct-Nov)
//  - poultry: winter/festival demand peak, monsoon disease + Shravan dip
//  - food processing: post-harvest inputs, festival (Diwali) demand
//  - handicrafts: festival & wedding-season demand (Sep-Dec), lean summer
//  - rural retail: tracks Kharif/Rabi harvest income; lean pre-harvest monsoon
//  - goat & sheep: festival/wedding meat demand, summer fodder & drought stress
export const SECTORS: Record<Sector, SectorProfile> = {
  dairy: {
    key: 'dairy', name: 'Dairy', emoji: '🐄', color: '#0ea5e9',
    commodity: 'Milk & cattle feed',
    seasonal: [1.02, 1.00, 0.98, 0.92, 0.86, 0.88, 0.95, 1.00, 1.04, 1.10, 1.08, 1.03],
    inputCostShare: 0.62, volatility: 0.08, climateSensitivity: 0.55, marketSensitivity: 0.5,
    climateMonths: [3, 4, 5, 6],
    climateNote: 'Summer heat-stress lowers milk yield; monsoon raises fodder cost.',
  },
  poultry: {
    key: 'poultry', name: 'Poultry', emoji: '🐔', color: '#f59e0b',
    commodity: 'Broiler & poultry feed (maize/soya)',
    seasonal: [1.12, 1.06, 1.00, 0.94, 0.84, 0.80, 0.76, 0.82, 0.96, 1.14, 1.20, 1.16],
    inputCostShare: 0.70, volatility: 0.18, climateSensitivity: 0.60, marketSensitivity: 0.70,
    climateMonths: [4, 5, 6, 7],
    climateNote: 'Summer heat mortality and monsoon disease outbreaks hit flocks.',
  },
  food_processing: {
    key: 'food_processing', name: 'Food Processing', emoji: '🫙', color: '#8b5cf6',
    commodity: 'Agri raw material',
    seasonal: [0.98, 0.96, 1.02, 1.00, 0.95, 0.92, 0.95, 1.02, 1.08, 1.18, 1.15, 1.05],
    inputCostShare: 0.58, volatility: 0.12, climateSensitivity: 0.35, marketSensitivity: 0.65,
    climateMonths: [5, 6],
    climateNote: 'Monsoon disrupts raw-material supply and storage.',
  },
  handicrafts: {
    key: 'handicrafts', name: 'Handicrafts', emoji: '🧵', color: '#ec4899',
    commodity: 'Raw material, yarn & dyes',
    seasonal: [0.90, 0.88, 0.92, 0.90, 0.86, 0.85, 0.92, 1.05, 1.15, 1.25, 1.20, 1.10],
    inputCostShare: 0.45, volatility: 0.16, climateSensitivity: 0.15, marketSensitivity: 0.40,
    climateMonths: [],
    climateNote: 'Low direct climate exposure; demand is festival/export-driven.',
  },
  rural_retail: {
    key: 'rural_retail', name: 'Rural Retail', emoji: '🏪', color: '#10b981',
    commodity: 'Consumer goods',
    seasonal: [1.00, 0.96, 1.08, 1.06, 0.98, 0.90, 0.86, 0.90, 1.02, 1.15, 1.12, 1.05],
    inputCostShare: 0.78, volatility: 0.10, climateSensitivity: 0.40, marketSensitivity: 0.45,
    climateMonths: [5, 6, 7],
    climateNote: 'Rural demand falls in the lean pre-harvest monsoon months.',
  },
  goat_sheep: {
    key: 'goat_sheep', name: 'Goat & Sheep', emoji: '🐐', color: '#84cc16',
    commodity: 'Goats, sheep & fodder',
    seasonal: [0.98, 0.95, 1.08, 1.10, 1.02, 1.05, 0.95, 0.92, 1.00, 1.12, 1.15, 1.08],
    inputCostShare: 0.55, volatility: 0.14, climateSensitivity: 0.50, marketSensitivity: 0.55,
    climateMonths: [3, 4, 5],
    climateNote: 'Summer fodder scarcity and drought stress lower weight gain; monsoon disease.',
  },
  fish_farming: {
    key: 'fish_farming', name: 'Fish Farming', emoji: '🐟', color: '#06b6d4', template: true,
    commodity: 'Fingerlings & feed',
    seasonal: [1.10, 1.08, 1.00, 0.92, 0.85, 0.82, 0.86, 0.92, 0.98, 1.05, 1.12, 1.14],
    inputCostShare: 0.55, volatility: 0.18, climateSensitivity: 0.65, marketSensitivity: 0.45,
    climateMonths: [4, 5, 6, 7],
    climateNote: 'Floods, heat and low dissolved oxygen cause fish kills; monsoon disrupts ponds.',
  },
  farm_machinery_rental: {
    key: 'farm_machinery_rental', name: 'Farm Machinery Rental', emoji: '🚜', color: '#f97316', template: true,
    commodity: 'Diesel & spares',
    seasonal: [0.85, 0.82, 0.95, 1.00, 1.05, 1.20, 1.18, 0.95, 0.98, 1.15, 1.20, 0.95],
    inputCostShare: 0.50, volatility: 0.20, climateSensitivity: 0.55, marketSensitivity: 0.55,
    climateMonths: [5, 6],
    climateNote: 'Late or failed monsoon collapses sowing-season rental demand.',
  },
  nursery_horticulture: {
    key: 'nursery_horticulture', name: 'Nursery & Horticulture', emoji: '🌱', color: '#22c55e', template: true,
    commodity: 'Saplings, seeds & inputs',
    seasonal: [0.90, 0.95, 1.10, 1.05, 1.08, 1.15, 1.05, 0.95, 1.05, 1.10, 0.95, 0.88],
    inputCostShare: 0.52, volatility: 0.16, climateSensitivity: 0.60, marketSensitivity: 0.40,
    climateMonths: [4, 5],
    climateNote: 'Heatwaves and erratic rain damage saplings and delay planting.',
  },
  mills: {
    key: 'mills', name: 'Rice / Flour / Oil Mill', emoji: '🏭', color: '#a16207', template: true,
    commodity: 'Paddy / wheat / oilseed',
    seasonal: [1.05, 1.08, 1.02, 1.05, 1.06, 0.95, 0.90, 0.88, 0.92, 1.02, 1.10, 1.10],
    inputCostShare: 0.72, volatility: 0.10, climateSensitivity: 0.30, marketSensitivity: 0.55,
    climateMonths: [],
    climateNote: 'Indirect exposure — a poor harvest reduces grain available to mill.',
  },
  rural_transport: {
    key: 'rural_transport', name: 'Rural Transport', emoji: '🚚', color: '#64748b', template: true,
    commodity: 'Diesel & vehicle upkeep',
    seasonal: [1.00, 0.96, 1.05, 1.02, 0.98, 0.92, 0.88, 0.92, 1.02, 1.15, 1.14, 1.06],
    inputCostShare: 0.68, volatility: 0.16, climateSensitivity: 0.35, marketSensitivity: 0.70,
    climateMonths: [6, 7],
    climateNote: 'Monsoon road damage disrupts routes and raises operating costs.',
  },
  beekeeping: {
    key: 'beekeeping', name: 'Beekeeping & Honey', emoji: '🍯', color: '#eab308', template: true,
    commodity: 'Bee colonies & sugar',
    seasonal: [1.05, 1.15, 1.20, 1.12, 0.95, 0.82, 0.78, 0.82, 0.95, 1.10, 1.08, 1.00],
    inputCostShare: 0.40, volatility: 0.20, climateSensitivity: 0.55, marketSensitivity: 0.45,
    climateMonths: [5, 6],
    climateNote: 'Heat, drought and pesticide-linked colony loss cut honey yield.',
  },
  bamboo_forest: {
    key: 'bamboo_forest', name: 'Bamboo & Forest Produce', emoji: '🪵', color: '#65a30d', template: true,
    commodity: 'Bamboo, cane & forest produce',
    seasonal: [0.95, 0.98, 1.05, 1.02, 0.95, 0.85, 0.82, 0.90, 1.05, 1.15, 1.12, 1.05],
    inputCostShare: 0.42, volatility: 0.18, climateSensitivity: 0.45, marketSensitivity: 0.40,
    climateMonths: [5, 6, 7],
    climateNote: 'Monsoon limits harvesting and forest access.',
  },
  shg_enterprise: {
    key: 'shg_enterprise', name: 'SHG Enterprise', emoji: '🧺', color: '#d946ef', template: true,
    commodity: 'Mixed inputs',
    seasonal: [0.98, 0.96, 1.00, 0.98, 0.95, 0.92, 0.95, 1.02, 1.08, 1.15, 1.10, 1.02],
    inputCostShare: 0.55, volatility: 0.14, climateSensitivity: 0.35, marketSensitivity: 0.45,
    climateMonths: [6],
    climateNote: 'Mixed activities; moderate seasonal and monsoon exposure.',
  },
  fpo_aggregation: {
    key: 'fpo_aggregation', name: 'FPO Aggregation', emoji: '🤝', color: '#14b8a6', template: true,
    commodity: 'Member produce',
    seasonal: [1.10, 1.08, 1.02, 0.95, 0.90, 0.85, 0.82, 0.88, 0.98, 1.12, 1.18, 1.15],
    inputCostShare: 0.80, volatility: 0.14, climateSensitivity: 0.40, marketSensitivity: 0.75,
    climateMonths: [5, 6],
    climateNote: 'Harvest failure shrinks aggregation volumes; price swings hit margins.',
  },
};

export const SECTOR_LIST = Object.values(SECTORS);

/** The six sectors modelled in depth (used to bias the demo dataset toward calibrated data). */
export const DEEP_SECTORS: Sector[] = ['dairy', 'poultry', 'food_processing', 'handicrafts', 'rural_retail', 'goat_sheep'];
