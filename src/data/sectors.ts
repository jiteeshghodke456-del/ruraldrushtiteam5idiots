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
}

// Seasonality profiles reflect well-documented rural income cycles:
//  - dairy: summer heat-stress dip (Apr-Jun), festival bump (Oct-Nov)
//  - poultry: winter/festival demand peak, monsoon disease + Shravan dip
//  - food processing: post-harvest inputs, festival (Diwali) demand
//  - handicrafts: festival & wedding-season demand (Sep-Dec), lean summer
//  - rural retail: tracks Kharif/Rabi harvest income; lean pre-harvest monsoon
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
};

export const SECTOR_LIST = Object.values(SECTORS);
