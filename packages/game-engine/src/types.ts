// ─── Core game types ────────────────────────────────────────────────────────

export type Difficulty = 'easy' | 'normal' | 'hard' | 'crisis';

export type ScenarioId =
  | 'hiperinflacion_1989'
  | 'corralito_2001'
  | 'convertibilidad'
  | 'rodrigazo_1975'
  | 'malvinas_1982'
  | 'kirchnerismo_boom'
  | 'libertad_avanza_2023'
  | 'guerra_ucrania_2022'
  | 'conflicto_iran_2024'
  | 'primavera_1983'
  | 'crisis_campo_2008'
  | 'corrida_2018'
  | 'pandemia_2020'
  | 'cepo_2011'
  | 'yrigoyen_1930'
  | 'peron_1946'
  | 'frondizi_1958'
  | 'peron_1973'
  | 'duhalde_2002'
  | 'cambiemos_2015';

/** One phase in a scenario's narrative arc. Cards whose category matches
 *  weightedCategories receive a 3× draw-weight bonus during this phase. */
export interface ScenarioArcPhase {
  maxTurn: number;
  weightedCategories: CardCategory[];
}

export interface ScenarioCalendar {
  startMonth: number; // 1-12
  startYear: number;
  turnsPerMonth: number; // how many game turns equal one calendar month
}

export interface HistoricalScenarioConfig {
  labelKey: string;
  periodKey: string;
  descriptionKey: string;
  entitlementRequired: 'mode_historical' | 'full_access';
  // Starting stat overrides (merged over difficulty preset)
  popularity: number;
  socialStability: number;
  mediaCredibility: number;
  inflation: number;
  publicDeficit: number;
  marketConfidence: number;
  currencyStrength: number;
  foreignReserves: number;
  gdpGrowth: number;
  governmentSeats: number;
  oppositionSeats: number;
}

export type Language = 'es' | 'en';

export type CardCategory = 'political' | 'economic' | 'social' | 'international' | 'crisis';

export type NegotiationType =
  'POLITICAL_DEAL' | 'BUDGET_CONCESSION' | 'EMERGENCY_DECREE' | 'COALITION_BUILDING';

export type CrisisType =
  'debtCrisis' | 'hyperinflationSpiral' | 'socialUnrest' | 'legislativeRebellion' | 'impeachmentAttempt';

export type GameOverReason =
  | 'hyperinflation'
  | 'popularityCollapse'
  | 'socialCollapse'
  | 'bankrupt'
  | 'impeachment'
  | 'term_complete'
  | 'election_loss'
  | 'deflation_spiral'
  | 'nuclear_annihilation'
  | 'military_defeat'
  | 'assassinated';

export interface PoliticalVars {
  popularity: number; // 0-100
  socialStability: number; // 0-100
  mediaCredibility: number; // 0-100
  emergencyDecreesUsed: number; // 0+
  popularityLowStreak: number; // consecutive turns below 5
  /** 0-100 personal protection of the president. Missing on saves made before it existed. */
  presidentialSecurity?: number;
}

export interface EconomicVars {
  inflation: number; // -20 to 200 (negative = deflation)
  publicDeficit: number; // 0-100 (% of GDP)
  marketConfidence: number; // 0-100
  currencyStrength: number; // 0-100
  foreignReserves: number; // 0-100
  gdpGrowth: number; // -10 to +10
}

export interface CongressState {
  governmentSeats: number; // 0-538
  oppositionSeats: number; // 0-538
  independentSeats: number; // 0-538
  coalitionTurnsRemaining: number; // 0+
  independentSupportBonus: number; // 0-100%
  lawsPassedThisRun: number; // 0+
  pendingVote: PendingVote | null;
  consultaBonus?: ConsultaBonus;
}

export interface ConsultaBonus {
  lawId: string;
  votes: number;
}

export type ChamberId = 'diputados' | 'senado';
export type LawMajority = 'simple' | 'absolute' | 'twoThirds';
export type LawTopic = 'penal' | 'tributaria' | 'electoral';
export type LawInitiative = 'executive' | 'opposition';

export interface LawProfile {
  majority?: LawMajority;
  topic?: LawTopic;
  controversial?: boolean;
  initiative?: LawInitiative;
  origin?: ChamberId;
}

export interface PendingVote {
  lawId: string;
  lawTitle: string;
  requiredSupport: number; // % needed to pass
  turnsRemaining: number;
}

export interface MediaState {
  currentHeadline: string;
  sentiment: number; // -100 (hostile) to +100 (supportive)
  activeSpins: SpinEffect[];
  /** The latest press action; it spaces them out and holds the card it was taken on. */
  lastPress?: import('./press.js').PressRecord;
}

export interface SpinEffect {
  id: string;
  turnsRemaining: number;
  popularityMod: number;
}

export interface Crisis {
  type: CrisisType;
  startTurn: number;
  turnsActive: number;
  turnsToResolve: number; // turns before game over if unresolved
  resolved: boolean;
}

export interface Shock {
  id: string;
  name: string;
  turnsRemaining: number;
  inflationMod: number;
  marketConfidenceMod: number;
  deficitMod: number;
  popularityMod: number;
}

export interface ChoiceEffect {
  careerManagementDelta?: number;
  careerAlliancesDelta?: number;
  careerBudgetDelta?: number;
  careerIntegrityDelta?: number;
  popularityDelta?: number;
  stabilityDelta?: number;
  mediaCredibilityDelta?: number;
  inflationDelta?: number;
  deficitDelta?: number;
  marketConfidenceDelta?: number;
  currencyStrengthDelta?: number;
  foreignReservesDelta?: number;
  gdpGrowthDelta?: number;
  governmentSeatsDelta?: number;
  lawsPassedDelta?: number;
  emergencyDecreeDelta?: number;
  securityDelta?: number;
  world?: import('./world/types.js').WorldEffect;
}

export type NumericEffectKey = Exclude<keyof ChoiceEffect, 'world'>;

export interface Choice {
  id: string;
  textKey: string; // i18n key
  effects: ChoiceEffect;
  requiresVote?: boolean;
  voteChance?: number; // 0-1, probability of passing without negotiation
  instantGameOver?: GameOverReason; // triggers immediate game over instead of normal effect
}

export interface EventCard {
  careerOffice?: import('./career.js').CareerStartOffice;
  id: string;
  category: CardCategory;
  titleKey: string;
  bodyKey: string;
  choices: Choice[];
  weight: number; // draw weight (higher = more frequent)
  minTurn?: number; // earliest turn this can appear
  maxTurn?: number; // latest turn this can appear
  requiredCrisis?: CrisisType; // only draw if this crisis is active
  minDifficulty?: Difficulty; // minimum difficulty to appear
  requiredParty?: import('./parties.js').PartyId;
  requiredPresident?: string;
  requiredChoice?: {
    cardId: string;
    choiceIndexes: number[];
    minTurnsAfter?: number;
    /** The earlier answer that raises the stakes of this card. */
    heavierAfter?: number;
  };
  // Character / memory fields
  characterId?: string; // which recurring character this card belongs to
  memoryFlagAdded?: string; // flag added to character when this card is drawn
  requiredFlags?: string[]; // only draw if character has ALL these flags
  forbiddenFlags?: string[]; // skip if character has ANY of these flags
  // Lifeline fields
  isLifeline?: boolean; // priority draw when variables in red zone
  lifelineFor?: string[]; // variable names this card helps recover
  // Congressional session
  isLaw?: boolean; // triggers congressional minigame instead of normal choice UI
  law?: LawProfile;
  /** When true, this event originates from external forces (foreign wars, pandemics, IMF pressure).
   *  Its draw weight is NOT adjusted by the state-aware category multiplier — it can appear
   *  regardless of how well or badly the domestic game is going. */
  isExogenous?: boolean;
  requiredWorld?: import('./world/types.js').WorldCondition;
  /** Can be drawn again after its cooldown instead of once per run. */
  repeatable?: boolean;
  /** Only drawn while presidential security is below this value. */
  maxSecurity?: number;
  /** Attack on the president: weight follows the threat and the outcome depends on security. */
  isAttack?: boolean;
}

export interface TurnEvent {
  turn: number;
  cardId: string;
  choiceIndex: number;
  effectsApplied: ChoiceEffect;
  negotiationUsed?: NegotiationType;
  crisisTriggered?: CrisisType;
  crisisResolved?: CrisisType;
}

export type CharacterId = 'ministro' | 'sindicalista' | 'periodista' | 'embajador' | 'gobernadora';

export interface RecurringCharacter {
  id: CharacterId;
  name: string;
  role: string;
  avatar: string; // emoji for MVP
  relationship: number; // -100 to +100
  memoryFlags: string[];
}

export interface GameState {
  career?: import('./career.js').CareerState;
  debate?: import('./debate.js').DebateState;
  presidentId?: string;
  id: string;
  seed: number;
  difficulty: Difficulty;
  activeScenario?: ScenarioId;
  turn: number; // 1-50
  language: Language;
  political: PoliticalVars;
  economic: EconomicVars;
  congress: CongressState;
  media: MediaState;
  activeCrises: Crisis[];
  activeShocks: Shock[];
  drawnCardIds: string[]; // for deduplication within a run
  history: TurnEvent[];
  isGameOver: boolean;
  gameOverReason: GameOverReason | null;
  score: number;
  currentMonth: number; // 1-12
  currentYear: number;
  characters: RecurringCharacter[];
  lastInflationBreakdown?: InflationBreakdown;
  /** Inflation before this turn's direct choice effects; consumed by advanceTurn. */
  pendingInflationBase?: number;
  /** Maps cardId → turn it was last played; used for cooldown enforcement */
  cardCooldowns: Record<string, number>;
  /** Current phase index in the scenario's narrative arc (0 = start). */
  scenarioArcPhase: number;
  /** Consecutive turns with inflation below -10 (deflationary spiral tracker). */
  deflationStreakTurns: number;
  /** Turns left in which a credible disinflation choice dampens inflationary pressure. */
  disinflationAnchorTurns?: number;
  /** Consecutive turns with no metrics going red (popularity, stability, confidence, reserves up; inflation, deficit down). */
  positiveStreak: number;
  /** True after losing presidential election — enters survival/lame-duck mode. */
  lameDuckMode?: boolean;
  /** Turns remaining in lame-duck mode before election_loss game over. */
  lameDuckTurnsRemaining?: number;
  /** Pandemic, crime, war, diplomacy and provinces simulation. Missing on saves made before it existed. */
  world?: import('./world/types.js').WorldState;
  /** Most recent attack on the president, for the turn report. */
  lastAttack?: { cardId: string; turn: number; outcome: import('./security.js').AttackOutcome };
}

export interface NegotiationResult {
  success: boolean;
  newState: GameState;
  votePassed: boolean;
}

export interface GameOverResult {
  reason: GameOverReason;
  score: number;
  turn: number;
  isWin: boolean;
}

export interface InflationBreakdown {
  directEffect: number;
  scenarioEffect: number;
  limitEffect: number;
  deficitPressure: number;
  marketDistrust: number;
  currencyWeakness: number;
  shockEffect: number;
  naturalDecay: number;
  accelerationEffect: number;
  previousInflation: number;
  newInflation: number;
  delta: number;
}

export interface DifficultyPreset {
  label: string;
  flavorKey: string;
  popularity: number;
  socialStability: number;
  mediaCredibility: number;
  inflation: number;
  publicDeficit: number;
  marketConfidence: number;
  currencyStrength: number;
  foreignReserves: number;
  gdpGrowth: number;
  governmentSeats: number;
  oppositionSeats: number;
  independentSeats: number;
}
