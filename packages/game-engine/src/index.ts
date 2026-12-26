// Public API for @republica/game-engine
export * from './world/index.js';
export {
  CAREER_START_OFFICES,
  CAREER_LABELS,
  canAdvanceCareer,
  getCareerChoicePreview,
  getCareerRequirements,
  isCareerStartOffice,
  isLowerOffice,
} from './career.js';
export type { CareerState, CareerOffice, CareerStartOffice } from './career.js';
export {
  getElectionNight,
  electionLeader,
  ELECTION_DISTRICTS,
  ELECTION_PARTIES,
  ELECTION_COUNT_STEPS,
} from './electionNight.js';
export type { ElectionNight, ElectionCountFrame, DistrictCount, PartyVotes } from './electionNight.js';
export { DEBATE_START_TURN, getDebateRound, isDebateCard, resolveDebateReply } from './debate.js';
export type { DebateState, DebateRound, DebateResult, DebateReply, DebateStrategy } from './debate.js';
export type {
  GameState,
  PoliticalVars,
  EconomicVars,
  CongressState,
  MediaState,
  Crisis,
  Shock,
  EventCard,
  Choice,
  ChoiceEffect,
  NumericEffectKey,
  TurnEvent,
  NegotiationResult,
  GameOverResult,
  DifficultyPreset,
  Difficulty,
  Language,
  CardCategory,
  CrisisType,
  GameOverReason,
  NegotiationType,
  RecurringCharacter,
  CharacterId,
  InflationBreakdown,
  ScenarioId,
  HistoricalScenarioConfig,
  ScenarioCalendar,
  ChamberId,
  ConsultaBonus,
  LawInitiative,
  LawMajority,
  LawProfile,
  LawTopic,
} from './types.js';

export {
  DIFFICULTY_PRESETS,
  DIFFICULTY_MODIFIERS,
  CRISIS_THRESHOLDS,
  GAME_OVER,
  SCORE_CONFIG,
  HISTORICAL_SCENARIOS,
  PRESIDENTIAL_ELECTION_TURN,
  SCENARIO_CALENDARS,
} from './constants.js';
export type { DifficultyModifiers } from './constants.js';

export { calculateInflation, calculateInflationBreakdown } from './inflation.js';
export { applyNegotiation, calculateElectionResult } from './congress.js';
export { PRESS_ACTIONS, PRESS_COOLDOWN_TURNS } from './media.js';
export type { PressAction, PressAftermath } from './media.js';
export { pressBlock, pressOptions } from './press.js';
export type { PressBlock, PressChange, PressOption, PressRecord, PressStat } from './press.js';
export { calculateScore } from './scoring.js';
export { detectCrises, isCrisisResolved } from './crises.js';
export { checkGameOver } from './gameOver.js';
export { presidentialSecurityOf, SECURITY_CRITICAL } from './security.js';
export type { AttackOutcome } from './security.js';
export { rollInternationalShock } from './shocks.js';
export {
  initGame,
  applyChoice,
  advanceTurn,
  drawNextCard,
  getSafestChoiceIndex,
  applyChoiceEffects,
} from './gameLoop.js';
export { ALL_CARDS, CARD_REGISTRY, getCard, drawCard } from './events/index.js';
export { recollect } from './events/memory.js';
export type { Mood, Recollection } from './events/memory.js';
export { diplomaticCardStatus, warCardStatus } from './events/worldCardStatus.js';
export type { WorldCardStatus } from './events/worldCardStatus.js';
export type { EntitlementId, EntitlementProduct } from './entitlements.js';
export {
  ENTITLEMENT_PRODUCTS,
  FREE_TIER,
  isFree,
  entitlementsForFeature,
  canPlayPresident,
  canPlayScenario,
  canStartRun,
} from './entitlements.js';
export { es } from './i18n/es.js';
export { en } from './i18n/en.js';
export { clamp, createRng } from './utils.js';
export { getFatalDecision, getCounterfactualKey, getBestMomentTurn } from './postMortem.js';
export { getContextPrefix } from './contextPrefixes.js';
export {
  resolveCongressSession,
  CONGRESS_ACTIONS,
  CONGRESS_ACTION_POINTS,
  CONSULTA_VOTE_BONUS,
  SWING_LEGISLATORS,
  SWING_LEGISLATOR_IDS,
  LAW_CHOICE,
  OPPOSITION_LAW_CHOICE,
  CONSULTA_COST,
  CONSULTA_DEFEAT,
  VETO_OVERRIDE_COST,
  isDecreeAllowed,
  consultaWinChance,
  lawInitiative,
  mergeEffects,
} from './congressSession.js';
export { CHAMBERS, BLOC_IDS, chamberBlocs } from './legislature.js';
export type { BlocId, BlocTally, ChamberBlocs, ChamberTally } from './legislature.js';
export type {
  CongressActionId,
  SwingLegislatorId,
  SwingChoice,
  CongressDecisions,
  CongressOutcome,
  ConsultaResult,
  LawResponse,
  SessionStatus,
} from './congressSession.js';
export { getAnibalLineKey } from './anibal.js';
export {
  replayRun,
  resolvePress,
  resolveTurn,
  endTurn,
  findWorstChoiceIndex,
  CRISIS_EXPRESS_TURNS,
  lastTurnOfRun,
  TIMEOUT_POPULARITY_PENALTY,
} from './run.js';
export { applyCrisisExpressMultiplier } from './crisisExpress.js';
export type { PressDecision, RunConfig, RunDecision, TurnDecision, TurnResult } from './run.js';
export {
  DAILY_CHALLENGE_DIFFICULTY,
  dailyChallengeConfig,
  dailyChallengeDate,
  dailyChallengeSeed,
  isDailyChallengeConfig,
} from './dailyChallenge.js';

export { scenarioAchievements } from './achievements.js';
export { keyDecisions } from './newspaperRecap.js';
export type { KeyDecision } from './newspaperRecap.js';
export { cabinetAdvice } from './cabinetAdvice.js';
export type { CabinetAdvice } from './cabinetAdvice.js';
export type { AchievementTier, ScenarioAchievement, ScenarioRecord } from './achievements.js';

export { partyForPresident } from './parties.js';
export type { PartyId } from './parties.js';
export { PRESIDENT_EXPANSION_ART } from './events/presidentExpansion.js';
export {
  isRunConfig,
  isRunDecision,
  isTurnDecision,
  normalizeDecision,
  MAX_RUN_DECISIONS,
  MAX_RANKED_RUN_DECISIONS,
} from './runValidation.js';
export { isRunMode, parseClassicSave, RUN_MODES, runModeOf } from './classicSave.js';
export type { ClassicSave, RunMode } from './classicSave.js';
export { canonicalPresident, isPresidentId, PRESIDENT_IDS, PRESIDENT_LABELS } from './presidents.js';
export * from './conquest/index.js';
