import type { Bloc, CountryId, PandemicPolicy, ProvinceId } from './types.js';

export const POPULATION = 46_000_000;
export const HOSPITAL_CAPACITY = 400_000;
export const PANDEMIC_SEED_INFECTED = 5_000;
export const PANDEMIC_END_INFECTED = 500;
export const HIGH_CRIME = 60;
export const PROVINCE_UNREST_ALERT = 70;
/** Unrest above which a province's own cards enter the deck. */
export const PROVINCE_UNREST_CARDS = 45;
export const ALLY_RELATION = 40;
export const HOSTILE_RELATION = -40;

export const PANDEMIC_RATES: Record<PandemicPolicy, { r: number; fatigue: number }> = {
  lockdown: { r: 0.7, fatigue: 8 },
  targeted: { r: 1.05, fatigue: 2 },
  open: { r: 1.45, fatigue: -10 },
  chaos: { r: 1.35, fatigue: 5 },
};

export const BASE_FATALITY = 0.005;
export const OVERLOADED_FATALITY = 0.015;
export const VACCINATION_PER_TURN = 0.08;
export const MAX_VACCINATED = 0.85;

export const COUNTRY_BLOC: Record<CountryId, Bloc> = {
  usa: 'west',
  eu: 'west',
  uk: 'west',
  brazil: 'neighbors',
  chile: 'neighbors',
  uruguay: 'neighbors',
  paraguay: 'neighbors',
  bolivia: 'neighbors',
  china: 'east',
  russia: 'east',
  venezuela: 'east',
  cuba: 'east',
  iran: 'east',
};

export const COUNTRIES = Object.keys(COUNTRY_BLOC) as CountryId[];

export const INITIAL_RELATIONS: Record<CountryId, number> = {
  usa: 10,
  eu: 15,
  uk: -20,
  china: 10,
  russia: 0,
  brazil: 30,
  chile: 25,
  uruguay: 30,
  paraguay: 20,
  bolivia: 15,
  venezuela: -10,
  cuba: -5,
  iran: -35,
};

/** Per-turn gains of an active trade deal. */
export const TRADE_GAINS: Record<CountryId, { reserves: number; gdp: number; confidence: number }> = {
  usa: { reserves: 0.2, gdp: 0.05, confidence: 0.3 },
  eu: { reserves: 0.2, gdp: 0.05, confidence: 0.2 },
  uk: { reserves: 0.1, gdp: 0.03, confidence: 0.2 },
  china: { reserves: 0.4, gdp: 0.08, confidence: -0.05 },
  russia: { reserves: 0.1, gdp: 0.02, confidence: -0.2 },
  brazil: { reserves: 0.2, gdp: 0.08, confidence: 0.05 },
  chile: { reserves: 0.15, gdp: 0.04, confidence: 0.05 },
  uruguay: { reserves: 0.05, gdp: 0.02, confidence: 0 },
  paraguay: { reserves: 0.05, gdp: 0.02, confidence: 0 },
  bolivia: { reserves: 0.1, gdp: 0.02, confidence: 0 },
  venezuela: { reserves: 0.15, gdp: 0.01, confidence: -0.3 },
  cuba: { reserves: 0, gdp: 0, confidence: -0.2 },
  iran: { reserves: 0.1, gdp: 0.01, confidence: -0.4 },
};

/** Signing with a bloc cools the rival bloc. */
export const RIVAL_BLOC_PENALTY: Record<Bloc, Partial<Record<Bloc, number>>> = {
  west: { east: -10 },
  east: { west: -10 },
  neighbors: {},
};

export const DEAL_RELATION_BONUS = 15;

export const PROVINCES: Record<ProvinceId, { populationShare: number; spread: number; baseUnrest: number }> =
  {
    buenos_aires: { populationShare: 0.38, spread: 1.3, baseUnrest: 30 },
    cordoba: { populationShare: 0.085, spread: 1, baseUnrest: 20 },
    santa_fe: { populationShare: 0.08, spread: 1, baseUnrest: 30 },
    mendoza: { populationShare: 0.045, spread: 0.8, baseUnrest: 15 },
    tucuman: { populationShare: 0.036, spread: 1.1, baseUnrest: 30 },
    neuquen: { populationShare: 0.015, spread: 0.7, baseUnrest: 20 },
  };

export const PROVINCE_IDS = Object.keys(PROVINCES) as ProvinceId[];

export const WAR_FRONTS = {
  malvinas: { troops: 10, enemyStrength: 14 },
  foreign: { troops: 2, enemyStrength: 6 },
} as const;
