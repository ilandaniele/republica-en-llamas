import type {
  DifficultyPreset,
  CrisisType,
  HistoricalScenarioConfig,
  ScenarioId,
  ScenarioCalendar,
  ScenarioArcPhase,
  CardCategory,
} from './types.js';

// ─── Difficulty presets ───────────────────────────────────────────────────────

export const DIFFICULTY_PRESETS: Record<string, DifficultyPreset> = {
  easy: {
    label: 'Fácil',
    flavorKey: 'difficulty.easy.flavor',
    popularity: 72,
    socialStability: 75,
    mediaCredibility: 65,
    inflation: 4,
    publicDeficit: 15,
    marketConfidence: 72,
    currencyStrength: 75,
    foreignReserves: 80,
    gdpGrowth: 3.5,
    governmentSeats: 310,
    oppositionSeats: 150,
    independentSeats: 78,
  },
  normal: {
    label: 'Normal',
    flavorKey: 'difficulty.normal.flavor',
    popularity: 50,
    socialStability: 55,
    mediaCredibility: 45,
    inflation: 12,
    publicDeficit: 40,
    marketConfidence: 50,
    currencyStrength: 55,
    foreignReserves: 50,
    gdpGrowth: 1.0,
    governmentSeats: 240,
    oppositionSeats: 210,
    independentSeats: 88,
  },
  hard: {
    label: 'Difícil',
    flavorKey: 'difficulty.hard.flavor',
    popularity: 35,
    socialStability: 40,
    mediaCredibility: 30,
    inflation: 22,
    publicDeficit: 55,
    marketConfidence: 35,
    currencyStrength: 40,
    foreignReserves: 30,
    gdpGrowth: -0.5,
    governmentSeats: 200,
    oppositionSeats: 240,
    independentSeats: 98,
  },
  crisis: {
    label: 'Crisis',
    flavorKey: 'difficulty.crisis.flavor',
    popularity: 20,
    socialStability: 25,
    mediaCredibility: 15,
    inflation: 38,
    publicDeficit: 68,
    marketConfidence: 20,
    currencyStrength: 25,
    foreignReserves: 15,
    gdpGrowth: -2.0,
    governmentSeats: 160,
    oppositionSeats: 270,
    independentSeats: 108,
  },
};

// ─── Difficulty modifiers (per-difficulty gameplay tuning) ────────────────────

export interface DifficultyModifiers {
  negativeEffectMultiplier: number;
  crisisMinTurn: number;
  impeachmentMinTurn: number;
  inflationAccelerationTurn: number;
  lifelineGuaranteeEvery: number;
}

export const DIFFICULTY_MODIFIERS: Record<string, DifficultyModifiers> = {
  easy: {
    negativeEffectMultiplier: 0.5,
    crisisMinTurn: 8,
    impeachmentMinTurn: 15,
    inflationAccelerationTurn: 10,
    lifelineGuaranteeEvery: 3,
  },
  normal: {
    negativeEffectMultiplier: 1.0,
    crisisMinTurn: 4,
    impeachmentMinTurn: 8,
    inflationAccelerationTurn: 5,
    lifelineGuaranteeEvery: 6,
  },
  hard: {
    negativeEffectMultiplier: 1.3,
    crisisMinTurn: 2,
    impeachmentMinTurn: 5,
    inflationAccelerationTurn: 3,
    lifelineGuaranteeEvery: 10,
  },
  crisis: {
    negativeEffectMultiplier: 1.6,
    crisisMinTurn: 1,
    impeachmentMinTurn: 3,
    inflationAccelerationTurn: 1,
    lifelineGuaranteeEvery: 99,
  },
};

// ─── Crisis thresholds ────────────────────────────────────────────────────────

export const CRISIS_THRESHOLDS: Record<CrisisType, Record<string, number>> = {
  debtCrisis: { publicDeficit: 70, marketConfidence: 30 },
  hyperinflationSpiral: { inflation: 40, currencyStrength: 25 },
  socialUnrest: { socialStability: 20, popularity: 15 },
  legislativeRebellion: { governmentSeats: 80, socialStability: 30 },
  impeachmentAttempt: { popularity: 10, mediaCredibility: 20, socialStability: 25 },
};

export const CRISIS_RESOLVE_TURNS: Record<CrisisType, number> = {
  debtCrisis: 4,
  hyperinflationSpiral: 3,
  socialUnrest: 5,
  legislativeRebellion: 3,
  impeachmentAttempt: 3,
};

// ─── Game over thresholds ─────────────────────────────────────────────────────

export const GAME_OVER = {
  MAX_INFLATION: 150,
  MIN_POPULARITY: 5,
  MIN_POPULARITY_STREAK: 3,
  MIN_SOCIAL_STABILITY: 0,
  MIN_FOREIGN_RESERVES: 0,
  MIN_MARKET_CONFIDENCE_FOR_BANKRUPT: 10,
  IMPEACHMENT_RESOLVE_TURNS: 3,
  MAX_TURNS: 50,
  LAME_DUCK_TURNS: 8,
} as const;

// ─── Congress seat totals ─────────────────────────────────────────────────────

export const TOTAL_SEATS = 538;

// ─── Presidential election ────────────────────────────────────────────────────

export const PRESIDENTIAL_ELECTION_TURN = 40;

// ─── Historical scenarios ─────────────────────────────────────────────────────

export const HISTORICAL_SCENARIOS: Record<ScenarioId, HistoricalScenarioConfig> = {
  hiperinflacion_1989: {
    labelKey: 'scenario.hiperinflacion_1989.label',
    periodKey: 'scenario.hiperinflacion_1989.period',
    descriptionKey: 'scenario.hiperinflacion_1989.description',
    entitlementRequired: 'mode_historical',
    popularity: 30,
    socialStability: 25,
    mediaCredibility: 20,
    inflation: 120,
    publicDeficit: 70,
    marketConfidence: 15,
    currencyStrength: 10,
    foreignReserves: 10,
    gdpGrowth: -5.0,
    governmentSeats: 180,
    oppositionSeats: 280,
  },
  corralito_2001: {
    labelKey: 'scenario.corralito_2001.label',
    periodKey: 'scenario.corralito_2001.period',
    descriptionKey: 'scenario.corralito_2001.description',
    entitlementRequired: 'mode_historical',
    popularity: 25,
    socialStability: 20,
    mediaCredibility: 30,
    inflation: 35,
    publicDeficit: 65,
    marketConfidence: 10,
    currencyStrength: 50,
    foreignReserves: 5,
    gdpGrowth: -4.4,
    governmentSeats: 170,
    oppositionSeats: 290,
  },
  convertibilidad: {
    labelKey: 'scenario.convertibilidad.label',
    periodKey: 'scenario.convertibilidad.period',
    descriptionKey: 'scenario.convertibilidad.description',
    entitlementRequired: 'mode_historical',
    popularity: 45,
    socialStability: 55,
    mediaCredibility: 40,
    inflation: 0,
    publicDeficit: 50,
    marketConfidence: 60,
    currencyStrength: 100,
    foreignReserves: 40,
    gdpGrowth: 6.0,
    governmentSeats: 230,
    oppositionSeats: 220,
  },
  rodrigazo_1975: {
    labelKey: 'scenario.rodrigazo_1975.label',
    periodKey: 'scenario.rodrigazo_1975.period',
    descriptionKey: 'scenario.rodrigazo_1975.description',
    entitlementRequired: 'mode_historical',
    popularity: 40,
    socialStability: 35,
    mediaCredibility: 30,
    inflation: 50,
    publicDeficit: 60,
    marketConfidence: 25,
    currencyStrength: 35,
    foreignReserves: 25,
    gdpGrowth: 0.5,
    governmentSeats: 260,
    oppositionSeats: 200,
  },
  malvinas_1982: {
    labelKey: 'scenario.malvinas_1982.label',
    periodKey: 'scenario.malvinas_1982.period',
    descriptionKey: 'scenario.malvinas_1982.description',
    entitlementRequired: 'mode_historical',
    popularity: 70,
    socialStability: 60,
    mediaCredibility: 40,
    inflation: 80,
    publicDeficit: 65,
    marketConfidence: 20,
    currencyStrength: 25,
    foreignReserves: 15,
    gdpGrowth: -3.0,
    governmentSeats: 190,
    oppositionSeats: 270,
  },
  kirchnerismo_boom: {
    labelKey: 'scenario.kirchnerismo_boom.label',
    periodKey: 'scenario.kirchnerismo_boom.period',
    descriptionKey: 'scenario.kirchnerismo_boom.description',
    entitlementRequired: 'mode_historical',
    popularity: 55,
    socialStability: 60,
    mediaCredibility: 50,
    inflation: 8,
    publicDeficit: 35,
    marketConfidence: 55,
    currencyStrength: 65,
    foreignReserves: 50,
    gdpGrowth: 8.8,
    governmentSeats: 290,
    oppositionSeats: 170,
  },
  libertad_avanza_2023: {
    labelKey: 'scenario.libertad_avanza_2023.label',
    periodKey: 'scenario.libertad_avanza_2023.period',
    descriptionKey: 'scenario.libertad_avanza_2023.description',
    entitlementRequired: 'full_access',
    popularity: 30,
    socialStability: 25,
    mediaCredibility: 20,
    inflation: 142,
    publicDeficit: 68,
    marketConfidence: 15,
    currencyStrength: 10,
    foreignReserves: 5,
    gdpGrowth: -2.7,
    governmentSeats: 70,
    oppositionSeats: 330,
  },
  guerra_ucrania_2022: {
    labelKey: 'scenario.guerra_ucrania_2022.label',
    periodKey: 'scenario.guerra_ucrania_2022.period',
    descriptionKey: 'scenario.guerra_ucrania_2022.description',
    entitlementRequired: 'full_access',
    popularity: 45,
    socialStability: 50,
    mediaCredibility: 40,
    inflation: 28,
    publicDeficit: 50,
    marketConfidence: 35,
    currencyStrength: 30,
    foreignReserves: 20,
    gdpGrowth: -1.5,
    governmentSeats: 210,
    oppositionSeats: 230,
  },
  conflicto_iran_2024: {
    labelKey: 'scenario.conflicto_iran_2024.label',
    periodKey: 'scenario.conflicto_iran_2024.period',
    descriptionKey: 'scenario.conflicto_iran_2024.description',
    entitlementRequired: 'full_access',
    popularity: 40,
    socialStability: 45,
    mediaCredibility: 35,
    inflation: 32,
    publicDeficit: 55,
    marketConfidence: 30,
    currencyStrength: 25,
    foreignReserves: 15,
    gdpGrowth: -2.0,
    governmentSeats: 200,
    oppositionSeats: 240,
  },
  primavera_1983: {
    labelKey: 'scenario.primavera_1983.label',
    periodKey: 'scenario.primavera_1983.period',
    descriptionKey: 'scenario.primavera_1983.description',
    entitlementRequired: 'mode_historical',
    popularity: 70,
    socialStability: 55,
    mediaCredibility: 60,
    inflation: 90,
    publicDeficit: 65,
    marketConfidence: 25,
    currencyStrength: 20,
    foreignReserves: 15,
    gdpGrowth: 2.0,
    governmentSeats: 254,
    oppositionSeats: 220,
  },
  crisis_campo_2008: {
    labelKey: 'scenario.crisis_campo_2008.label',
    periodKey: 'scenario.crisis_campo_2008.period',
    descriptionKey: 'scenario.crisis_campo_2008.description',
    entitlementRequired: 'mode_historical',
    popularity: 55,
    socialStability: 50,
    mediaCredibility: 40,
    inflation: 25,
    publicDeficit: 35,
    marketConfidence: 45,
    currencyStrength: 50,
    foreignReserves: 55,
    gdpGrowth: 6.0,
    governmentSeats: 290,
    oppositionSeats: 170,
  },
  corrida_2018: {
    labelKey: 'scenario.corrida_2018.label',
    periodKey: 'scenario.corrida_2018.period',
    descriptionKey: 'scenario.corrida_2018.description',
    entitlementRequired: 'mode_historical',
    popularity: 45,
    socialStability: 45,
    mediaCredibility: 50,
    inflation: 30,
    publicDeficit: 50,
    marketConfidence: 35,
    currencyStrength: 30,
    foreignReserves: 30,
    gdpGrowth: -2.5,
    governmentSeats: 230,
    oppositionSeats: 230,
  },
  pandemia_2020: {
    labelKey: 'scenario.pandemia_2020.label',
    periodKey: 'scenario.pandemia_2020.period',
    descriptionKey: 'scenario.pandemia_2020.description',
    entitlementRequired: 'mode_historical',
    popularity: 65,
    socialStability: 55,
    mediaCredibility: 50,
    inflation: 35,
    publicDeficit: 50,
    marketConfidence: 30,
    currencyStrength: 30,
    foreignReserves: 20,
    gdpGrowth: -8.0,
    governmentSeats: 245,
    oppositionSeats: 215,
  },
  cepo_2011: {
    labelKey: 'scenario.cepo_2011.label',
    periodKey: 'scenario.cepo_2011.period',
    descriptionKey: 'scenario.cepo_2011.description',
    entitlementRequired: 'mode_historical',
    popularity: 60,
    socialStability: 55,
    mediaCredibility: 35,
    inflation: 25,
    publicDeficit: 45,
    marketConfidence: 35,
    currencyStrength: 40,
    foreignReserves: 45,
    gdpGrowth: 2.0,
    governmentSeats: 270,
    oppositionSeats: 190,
  },
};

// ─── Scenario calendars (start date + turn pacing) ────────────────────────────

export const SCENARIO_CALENDARS: Record<ScenarioId, ScenarioCalendar> = {
  hiperinflacion_1989: { startMonth: 1, startYear: 1989, turnsPerMonth: 2 },
  corralito_2001: { startMonth: 12, startYear: 2001, turnsPerMonth: 2 },
  convertibilidad: { startMonth: 4, startYear: 1991, turnsPerMonth: 3 },
  rodrigazo_1975: { startMonth: 6, startYear: 1975, turnsPerMonth: 2 },
  malvinas_1982: { startMonth: 4, startYear: 1982, turnsPerMonth: 2 },
  kirchnerismo_boom: { startMonth: 12, startYear: 2003, turnsPerMonth: 3 },
  libertad_avanza_2023: { startMonth: 12, startYear: 2023, turnsPerMonth: 2 },
  guerra_ucrania_2022: { startMonth: 2, startYear: 2022, turnsPerMonth: 2 },
  conflicto_iran_2024: { startMonth: 4, startYear: 2024, turnsPerMonth: 2 },
  primavera_1983: { startMonth: 12, startYear: 1983, turnsPerMonth: 2 },
  crisis_campo_2008: { startMonth: 3, startYear: 2008, turnsPerMonth: 2 },
  corrida_2018: { startMonth: 4, startYear: 2018, turnsPerMonth: 2 },
  pandemia_2020: { startMonth: 3, startYear: 2020, turnsPerMonth: 2 },
  cepo_2011: { startMonth: 11, startYear: 2011, turnsPerMonth: 2 },
};

// ─── Scenario narrative arcs ──────────────────────────────────────────────────
// Each scenario has phases. Cards whose category matches weightedCategories
// receive 3× draw weight during that phase, creating cause-effect narrative flow.

export const SCENARIO_ARCS: Partial<Record<ScenarioId, ScenarioArcPhase[]>> = {
  hiperinflacion_1989: [
    { maxTurn: 6, weightedCategories: ['economic' as CardCategory] },
    { maxTurn: 14, weightedCategories: ['crisis' as CardCategory, 'economic' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['crisis' as CardCategory, 'social' as CardCategory] },
  ],
  corralito_2001: [
    { maxTurn: 5, weightedCategories: ['economic' as CardCategory, 'international' as CardCategory] },
    { maxTurn: 12, weightedCategories: ['crisis' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['political' as CardCategory, 'crisis' as CardCategory] },
  ],
  convertibilidad: [
    { maxTurn: 8, weightedCategories: ['economic' as CardCategory, 'international' as CardCategory] },
    { maxTurn: 18, weightedCategories: ['political' as CardCategory, 'economic' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['crisis' as CardCategory, 'economic' as CardCategory] },
  ],
  rodrigazo_1975: [
    { maxTurn: 4, weightedCategories: ['social' as CardCategory, 'economic' as CardCategory] },
    { maxTurn: 12, weightedCategories: ['crisis' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['political' as CardCategory, 'crisis' as CardCategory] },
  ],
  malvinas_1982: [
    { maxTurn: 5, weightedCategories: ['international' as CardCategory, 'political' as CardCategory] },
    { maxTurn: 15, weightedCategories: ['crisis' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['economic' as CardCategory, 'political' as CardCategory] },
  ],
  kirchnerismo_boom: [
    { maxTurn: 8, weightedCategories: ['economic' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 18, weightedCategories: ['political' as CardCategory, 'international' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['crisis' as CardCategory, 'economic' as CardCategory] },
  ],
  libertad_avanza_2023: [
    { maxTurn: 5, weightedCategories: ['economic' as CardCategory, 'political' as CardCategory] },
    { maxTurn: 14, weightedCategories: ['crisis' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['crisis' as CardCategory, 'political' as CardCategory] },
  ],
  guerra_ucrania_2022: [
    { maxTurn: 5, weightedCategories: ['international' as CardCategory, 'economic' as CardCategory] },
    { maxTurn: 15, weightedCategories: ['international' as CardCategory, 'crisis' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['political' as CardCategory, 'economic' as CardCategory] },
  ],
  conflicto_iran_2024: [
    { maxTurn: 5, weightedCategories: ['international' as CardCategory, 'economic' as CardCategory] },
    { maxTurn: 14, weightedCategories: ['crisis' as CardCategory, 'international' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['political' as CardCategory, 'economic' as CardCategory] },
  ],
  primavera_1983: [
    { maxTurn: 5, weightedCategories: ['political' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 14, weightedCategories: ['economic' as CardCategory, 'international' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['crisis' as CardCategory, 'political' as CardCategory] },
  ],
  crisis_campo_2008: [
    { maxTurn: 5, weightedCategories: ['economic' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 12, weightedCategories: ['social' as CardCategory, 'political' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['political' as CardCategory, 'international' as CardCategory] },
  ],
  corrida_2018: [
    { maxTurn: 5, weightedCategories: ['economic' as CardCategory, 'international' as CardCategory] },
    { maxTurn: 14, weightedCategories: ['crisis' as CardCategory, 'economic' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['political' as CardCategory, 'social' as CardCategory] },
  ],
  pandemia_2020: [
    { maxTurn: 5, weightedCategories: ['social' as CardCategory, 'crisis' as CardCategory] },
    { maxTurn: 14, weightedCategories: ['economic' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['political' as CardCategory, 'economic' as CardCategory] },
  ],
  cepo_2011: [
    { maxTurn: 5, weightedCategories: ['economic' as CardCategory, 'political' as CardCategory] },
    { maxTurn: 14, weightedCategories: ['political' as CardCategory, 'social' as CardCategory] },
    { maxTurn: 50, weightedCategories: ['international' as CardCategory, 'economic' as CardCategory] },
  ],
};

// ─── Negotiation costs & effects ─────────────────────────────────────────────

export const NEGOTIATION_CONFIG = {
  POLITICAL_DEAL: {
    popularityDelta: -5,
    independentSupportBonus: 20,
    durationTurns: 1,
  },
  BUDGET_CONCESSION: {
    deficitDelta: 3,
    independentSupportBonus: 30,
    durationTurns: 1,
  },
  EMERGENCY_DECREE: {
    emergencyDecreeDelta: 1,
    instabilityPenaltyThreshold: 2,
    instabilityPenalty: 5,
    credibilityPenalty: 10,
    passesAutomatically: true,
  },
  COALITION_BUILDING: {
    popularityDelta: -8,
    stabilityDelta: -5,
    governmentSeatsDelta: 15,
    durationTurns: 3,
  },
} as const;

// ─── Card draw weights ────────────────────────────────────────────────────────

export const BASE_CATEGORY_WEIGHTS: Record<string, number> = {
  political: 25,
  economic: 25,
  social: 25,
  international: 20,
  crisis: 5,
};

// ─── Score multipliers ────────────────────────────────────────────────────────

export const SCORE_CONFIG = {
  TURN_MULTIPLIER: 100,
  POPULARITY_MULTIPLIER: 2,
  STABILITY_MULTIPLIER: 1.5,
  MARKET_CONFIDENCE_MULTIPLIER: 1.5,
  LAW_PASSED_BONUS: 50,
  EMERGENCY_DECREE_PENALTY: 75,
  INFLATION_PENALTY: 10,
  DEFICIT_PENALTY: 5,
} as const;

// ─── Card cooldown & weight-decay ──────────────────────────────────────────────

/** A card cannot be drawn again for this many turns after it fires. */
export const CARD_COOLDOWN_TURNS = 6;

/** If a card fired within this many turns it gets its weight multiplied by 0.3. */
export const CARD_WEIGHT_DECAY_WINDOW = 10;

// ─── Congress session cadence ─────────────────────────────────────────────────

/** Every N turns a SESIÓN LEGISLATIVA card is forced instead of a normal draw. */
export const CONGRESS_SESSION_INTERVAL = 4;
