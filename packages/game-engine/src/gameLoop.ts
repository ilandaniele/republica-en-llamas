import type {
  GameState,
  Difficulty,
  Language,
  ChoiceEffect,
  EventCard,
  TurnEvent,
  RecurringCharacter,
  ScenarioId,
  ScenarioCalendar,
  Shock,
} from './types.js';
import {
  DIFFICULTY_PRESETS,
  DIFFICULTY_MODIFIERS,
  TOTAL_SEATS,
  CONGRESS_SESSION_INTERVAL,
  PRESIDENTIAL_ELECTION_TURN,
  HISTORICAL_SCENARIOS,
  SCENARIO_CALENDARS,
  SCENARIO_ARCS,
  GAME_OVER,
} from './constants.js';
import { calculateInflationBreakdown, DISINFLATION_ANCHOR_TURNS } from './inflation.js';
import { applyDeficitDrift } from './fiscal.js';
import { calculateScore } from './scoring.js';
import { detectCrises, tickCrises } from './crises.js';
import { checkGameOver } from './gameOver.js';
import { rollInternationalShock, tickShocks } from './shocks.js';
import { SCENARIO_OPENING_SHOCKS } from './scenarioShocks.js';
import { tickMediaEffects } from './media.js';
import { drawCard, getCard, CARD_REGISTRY } from './events/index.js';
import { rapportOf, rememberedEffects } from './events/memory.js';
import { createRng, clamp, generateId } from './utils.js';
import { applyWorldEffect, createWorld, tickWorld } from './world/index.js';
import { presidentStartingEffects } from './presidents.js';
import { getDebateRound, isDebateCard, resolveDebateReply } from './debate.js';
import { calculateElectionResult } from './congress.js';
import { applySecurityEffect, resolveAttack, STARTING_SECURITY, tickSecurity } from './security.js';
import {
  advanceCareerTurn,
  applyCareerChoice,
  createCareer,
  drawCareerCard,
  isLowerOffice,
  type CareerStartOffice,
} from './career.js';

export function initGame(
  difficulty: Difficulty,
  seed: number,
  language: Language = 'es',
  scenarioId?: ScenarioId,
  presidentId?: string,
  careerStart?: CareerStartOffice,
): GameState {
  if (careerStart && scenarioId) throw new Error('Career cannot use a historical scenario');
  const preset = DIFFICULTY_PRESETS[difficulty];
  if (!preset) throw new Error(`Unknown difficulty: ${difficulty}`);

  const scenario = scenarioId ? HISTORICAL_SCENARIOS[scenarioId] : undefined;

  // Scenario starting stats replace the difficulty preset
  const stats = scenario ?? preset;
  // Add ±8 random variance to starting congress composition (seeded for determinism)
  const congrRng = createRng(seed + 77);
  const congrVariance = Math.floor((congrRng() - 0.5) * 16);
  const finalGovSeats = clamp(stats.governmentSeats + congrVariance, 50, 480);
  const independentSeats = TOTAL_SEATS - finalGovSeats - stats.oppositionSeats;

  const initialCharacters = initialCharactersFor(scenarioId);
  const openingShocks = scenarioId ? getScenarioOpeningShocks(scenarioId) : [];

  const calendar = calendarFor(scenarioId);
  const effects = presidentStartingEffects(presidentId);

  const state: GameState = {
    id: generateId('run', createRng(seed)),
    seed,
    ...(presidentId ? { presidentId } : {}),
    difficulty,
    ...(scenarioId !== undefined ? { activeScenario: scenarioId } : {}),
    turn: 1,
    language,
    political: {
      popularity: clamp(stats.popularity + (effects.popularityDelta ?? 0), 0, 100),
      socialStability: clamp(stats.socialStability + (effects.stabilityDelta ?? 0), 0, 100),
      mediaCredibility: clamp(stats.mediaCredibility + (effects.mediaCredibilityDelta ?? 0), 0, 100),
      emergencyDecreesUsed: 0,
      popularityLowStreak: 0,
      presidentialSecurity: STARTING_SECURITY[difficulty],
    },
    economic: {
      inflation: stats.inflation,
      publicDeficit: stats.publicDeficit,
      marketConfidence: clamp(stats.marketConfidence + (effects.marketConfidenceDelta ?? 0), 0, 100),
      currencyStrength: stats.currencyStrength,
      foreignReserves: stats.foreignReserves,
      gdpGrowth: stats.gdpGrowth,
    },
    congress: {
      governmentSeats: finalGovSeats,
      oppositionSeats: stats.oppositionSeats,
      independentSeats,
      coalitionTurnsRemaining: 0,
      independentSupportBonus: 0,
      lawsPassedThisRun: 0,
      pendingVote: null,
    },
    media: {
      currentHeadline: '',
      sentiment: 0,
      activeSpins: [],
    },
    activeCrises: [],
    activeShocks: openingShocks,
    drawnCardIds: [],
    history: [],
    isGameOver: false,
    gameOverReason: null,
    score: 0,
    currentMonth: calendar.startMonth,
    currentYear: calendar.startYear,
    characters: initialCharacters,
    cardCooldowns: {},
    scenarioArcPhase: 0,
    deflationStreakTurns: 0,
    positiveStreak: 0,
    world: createWorld(scenarioId),
  };
  return careerStart ? createCareer(state, careerStart) : state;
}

const DEFAULT_CALENDAR: ScenarioCalendar = { startMonth: 1, startYear: 2024, turnsPerMonth: 3 };

function beginCareerPresidency(state: GameState): GameState {
  const career = state.career!;
  const initial = initGame(state.difficulty, state.seed, state.language, undefined, state.presidentId);
  const next: GameState = {
    ...initial,
    currentMonth: (state.currentMonth % 12) + 1,
    currentYear: state.currentYear + (state.currentMonth === 12 ? 1 : 0),
    political: {
      ...initial.political,
      popularity: clamp(
        initial.political.popularity + Math.floor((state.political.popularity - 50) / 5),
        0,
        100,
      ),
    },
    career: {
      ...career,
      completedTurns: state.turn,
      pendingInauguration: false,
      previousHistory: state.history,
    },
  };
  return { ...next, score: calculateScore(next) };
}

function calendarFor(scenarioId: ScenarioId | undefined): ScenarioCalendar {
  return scenarioId ? SCENARIO_CALENDARS[scenarioId] : DEFAULT_CALENDAR;
}

// Scenario flag pushed to first character so requiredFlags cards can filter
function initialCharactersFor(scenarioId: ScenarioId | undefined): RecurringCharacter[] {
  if (!scenarioId) return INITIAL_CHARACTERS;
  const scenarioFlag = `scenario_${scenarioId}`;
  return INITIAL_CHARACTERS.map((c, i) => (i === 0 ? { ...c, memoryFlags: [scenarioFlag] } : c));
}

const INITIAL_CHARACTERS: RecurringCharacter[] = [
  {
    id: 'ministro',
    name: 'Luis Caputo',
    role: 'Ministro de Economía',
    avatar: '💼',
    relationship: 0,
    memoryFlags: [],
  },
  {
    id: 'sindicalista',
    name: 'Pablo Moyano',
    role: 'Líder de Camioneros',
    avatar: '✊',
    relationship: 0,
    memoryFlags: [],
  },
  {
    id: 'periodista',
    name: 'Cristina Pérez',
    role: 'Periodista de Investigación',
    avatar: '📰',
    relationship: 0,
    memoryFlags: [],
  },
  {
    id: 'embajador',
    name: 'Kristalina Georgieva',
    role: 'Directora del FMI',
    avatar: '🌐',
    relationship: 0,
    memoryFlags: [],
  },
  {
    id: 'gobernadora',
    name: 'Axel Kicillof',
    role: 'Gobernador de Buenos Aires',
    avatar: '🏛',
    relationship: 0,
    memoryFlags: [],
  },
];

function getScenarioOpeningShocks(scenarioId: ScenarioId): Shock[] {
  return (SCENARIO_OPENING_SHOCKS[scenarioId] ?? []).map((shock) => ({ ...shock }));
}

function withEconomic(s: GameState, economic: Partial<GameState['economic']>): GameState {
  return { ...s, economic: { ...s.economic, ...economic } };
}

function withPolitical(s: GameState, political: Partial<GameState['political']>): GameState {
  return { ...s, political: { ...s.political, ...political } };
}

// Per-turn mechanics of each historical scenario. kirchnerismo_boom is handled at effect-application level.
const SCENARIO_MECHANICS: Partial<Record<ScenarioId, (s: GameState) => GameState>> = {
  // Inflation compounds every turn
  hiperinflacion_1989: (s) =>
    withEconomic(s, {
      inflation: clamp(s.economic.inflation + Math.floor(s.economic.inflation * 0.02), 0, 200),
    }),
  // Reserves permanently capped
  corralito_2001: (s) => withEconomic(s, { foreignReserves: Math.min(s.economic.foreignReserves, 5) }),
  // A currency peg drains reserves; it cannot erase price or devaluation shocks.
  convertibilidad: (s) => withEconomic(s, { foreignReserves: clamp(s.economic.foreignReserves - 3, 0, 100) }),
  // One-time tarifazo on turn 1
  rodrigazo_1975: (s) =>
    s.turn === 1
      ? withPolitical(withEconomic(s, { publicDeficit: clamp(s.economic.publicDeficit + 40, 0, 100) }), {
          popularity: clamp(s.political.popularity - 40, 0, 100),
        })
      : s,
  // Motosierra: each turn cuts deficit but hits popularity
  libertad_avanza_2023: (s) =>
    withPolitical(withEconomic(s, { publicDeficit: clamp(s.economic.publicDeficit - 1.5, 0, 100) }), {
      popularity: clamp(s.political.popularity - 1, 0, 100),
    }),
  // Energy import cost drains reserves every turn
  guerra_ucrania_2022: (s) =>
    withEconomic(s, {
      foreignReserves: clamp(s.economic.foreignReserves - 2, 0, 100),
      inflation: clamp(s.economic.inflation + 0.5, -20, 200),
    }),
  // Oil price pressure adds inflation each turn
  conflicto_iran_2024: (s) =>
    withEconomic(s, {
      inflation: clamp(s.economic.inflation + 1.5, -20, 200),
      marketConfidence: clamp(s.economic.marketConfidence - 0.5, 0, 100),
    }),
  // Inertial inflation from the military era rises every turn
  primavera_1983: (s) => withEconomic(s, { inflation: clamp(s.economic.inflation + 1, -20, 200) }),
  // Road blockades erode stability during the first months
  crisis_campo_2008: (s) =>
    s.turn <= 10 ? withPolitical(s, { socialStability: clamp(s.political.socialStability - 1, 0, 100) }) : s,
  // Capital flight drains reserves and the peso every turn
  corrida_2018: (s) =>
    withEconomic(s, {
      foreignReserves: clamp(s.economic.foreignReserves - 1.5, 0, 100),
      currencyStrength: clamp(s.economic.currencyStrength - 1, 0, 100),
    }),
  // The blue-dollar gap leaks reserves and feeds inflation every turn
  cepo_2011: (s) =>
    withEconomic(s, {
      foreignReserves: clamp(s.economic.foreignReserves - 1, 0, 100),
      inflation: clamp(s.economic.inflation + 0.5, -20, 200),
    }),
  // World trade keeps shrinking: exports and jobs go with it
  yrigoyen_1930: (s) =>
    withPolitical(withEconomic(s, { marketConfidence: clamp(s.economic.marketConfidence - 0.5, 0, 100) }), {
      socialStability: clamp(s.political.socialStability - 0.5, 0, 100),
    }),
  // The gold of the war pays for everything, until it runs out
  peron_1946: (s) =>
    s.economic.foreignReserves > 0
      ? withPolitical(withEconomic(s, { foreignReserves: clamp(s.economic.foreignReserves - 2.5, 0, 100) }), {
          popularity: clamp(s.political.popularity + 0.5, 0, 100),
        })
      : s,
  // New wells save the dollars that used to go in fuel, while the barracks lose patience
  frondizi_1958: (s) =>
    withPolitical(withEconomic(s, { foreignReserves: clamp(s.economic.foreignReserves + 1, 0, 100) }), {
      socialStability: clamp(s.political.socialStability - 0.75, 0, 100),
    }),
  // Frozen prices hold inflation back and empty the public purse
  peron_1973: (s) =>
    withEconomic(s, {
      inflation: clamp(s.economic.inflation - 1, -20, 200),
      publicDeficit: clamp(s.economic.publicDeficit + 1.5, 0, 100),
    }),
  // Without credit, a cheap peso makes exports bring dollars in
  duhalde_2002: (s) =>
    withEconomic(s, {
      foreignReserves: clamp(s.economic.foreignReserves + 1, 0, 100),
      inflation: clamp(s.economic.inflation + 0.5, -20, 200),
    }),
  // Borrowing abroad props reserves up and the bill grows
  cambiemos_2015: (s) =>
    withEconomic(s, {
      foreignReserves: clamp(s.economic.foreignReserves + 1, 0, 100),
      publicDeficit: clamp(s.economic.publicDeficit + 0.75, 0, 100),
    }),
};

function applyScenarioMechanics(state: GameState): GameState {
  const mechanic = state.activeScenario ? SCENARIO_MECHANICS[state.activeScenario] : undefined;
  return mechanic ? mechanic(state) : state;
}

function applyDebateChoice(state: GameState, cardId: string, choiceIndex: number): GameState {
  const { debate, effects } = resolveDebateReply(state, cardId, choiceIndex);
  const applied = applyEffects(state, effects);
  const rounds = debate.rounds.map((round, index) =>
    index === debate.rounds.length - 1
      ? { ...round, popularityDelta: applied.political.popularity - state.political.popularity }
      : round,
  );
  return {
    ...applied,
    debate: { ...debate, rounds },
    drawnCardIds: [...state.drawnCardIds, cardId],
    cardCooldowns: { ...state.cardCooldowns, [cardId]: state.turn },
    history: [...state.history, { turn: state.turn, cardId, choiceIndex, effectsApplied: effects }],
  };
}

export function applyChoice(state: GameState, cardId: string, choiceIndex: number): GameState {
  if (isLowerOffice(state)) return applyCareerChoice(state, cardId, choiceIndex);
  if (isDebateCard(cardId)) return applyDebateChoice(state, cardId, choiceIndex);
  if (cardId === 'pol_election_result') {
    if (state.turn !== PRESIDENTIAL_ELECTION_TURN) throw new Error('Election outside scheduled turn');
    choiceIndex = calculateElectionResult(state).won ? 0 : 1;
  }
  const card = getCard(cardId);
  const choice = card.choices[choiceIndex];
  if (!choice) throw new Error(`Choice ${choiceIndex} not found on card ${cardId}`);

  // Instant game over — skip normal effect application
  // Special case: election_loss enters lame-duck mode instead of ending the game
  if (choice.instantGameOver) {
    if (choice.instantGameOver === 'election_loss') {
      // Enter 8-turn lame duck survival mode
      const newState: GameState = {
        ...state,
        drawnCardIds: [...state.drawnCardIds, cardId],
        cardCooldowns: { ...state.cardCooldowns, [cardId]: state.turn },
        history: [
          ...state.history,
          { turn: state.turn, cardId, choiceIndex, effectsApplied: choice.effects },
        ],
        lameDuckMode: true,
        lameDuckTurnsRemaining: GAME_OVER.LAME_DUCK_TURNS,
        political: {
          ...state.political,
          popularity: clamp(state.political.popularity - 15, 0, 100),
          socialStability: clamp(state.political.socialStability - 10, 0, 100),
        },
        economic: {
          ...state.economic,
          publicDeficit: clamp(state.economic.publicDeficit + 5, 0, 100),
        },
      };
      return newState;
    }
    return {
      ...(cardId === 'pol_election_result' ? applyEffects(state, choice.effects) : state),
      drawnCardIds: [...state.drawnCardIds, cardId],
      cardCooldowns: { ...state.cardCooldowns, [cardId]: state.turn },
      history: [...state.history, { turn: state.turn, cardId, choiceIndex, effectsApplied: choice.effects }],
      isGameOver: true,
      gameOverReason: choice.instantGameOver,
    };
  }

  const effects = rememberedEffects(state, card, choice.effects);
  let s = applyEffects(state, effects);

  // Track card as drawn + record cooldown
  s = {
    ...s,
    drawnCardIds: [...s.drawnCardIds, cardId],
    cardCooldowns: { ...s.cardCooldowns, [cardId]: s.turn },
  };

  // Apply character memory if this is a character card
  if (card.characterId) {
    s = applyCharacterMemory(s, card.characterId, card.memoryFlagAdded, rapportOf(cardId, choiceIndex));
  } else if (card.memoryFlagAdded && s.characters.length > 0) {
    // Non-character chained card: store global flag on first character so requiredFlags checks find it
    s = {
      ...s,
      characters: s.characters.map((char, i) =>
        i === 0 ? { ...char, memoryFlags: [...char.memoryFlags, card.memoryFlagAdded!] } : char,
      ),
    };
  }

  // Record turn event
  const event: TurnEvent = {
    turn: s.turn,
    cardId,
    choiceIndex,
    effectsApplied: effects,
  };

  s = {
    ...s,
    history: [...s.history, event],
  };

  return card.isAttack ? applyAttackOutcome(s, cardId) : s;
}

function applyAttackOutcome(state: GameState, cardId: string): GameState {
  const { outcome, effects } = resolveAttack(state);
  const s: GameState = {
    ...applyEffects(state, effects),
    lastAttack: { cardId, turn: state.turn, outcome },
  };
  return outcome === 'killed'
    ? { ...s, isGameOver: true, gameOverReason: 'assassinated', score: calculateScore(s) }
    : s;
}

function applyCharacterMemory(
  state: GameState,
  characterId: string,
  flagToAdd: string | undefined,
  rapport: number,
): GameState {
  const characters = state.characters.map((char) => {
    if (char.id !== characterId) return char;
    const newFlags = flagToAdd ? [...char.memoryFlags, flagToAdd] : char.memoryFlags;
    return {
      ...char,
      relationship: clamp(char.relationship + rapport, -100, 100),
      memoryFlags: newFlags,
    };
  });
  return { ...state, characters };
}

export function advanceTurn(state: GameState): GameState {
  if (state.career?.pendingInauguration) return beginCareerPresidency(state);
  if (isLowerOffice(state)) return advanceCareerTurn(state);
  const { pendingInflationBase, ...current } = state;
  const previousInflation = pendingInflationBase ?? state.economic.inflation;
  let s: GameState = tickCrises(tickMediaEffects(current));
  s = tickCongress(s);
  s = applyInflation(s);
  s = applyDeficitDrift(s);
  const macroBreakdown = s.lastInflationBreakdown!;
  s = applyScenarioMechanics(s);
  s = tickSecurity(tickWorld(s));
  s = {
    ...s,
    lastInflationBreakdown: {
      ...macroBreakdown,
      directEffect: state.economic.inflation - previousInflation,
      scenarioEffect: s.economic.inflation - macroBreakdown.newInflation,
      previousInflation,
      newInflation: s.economic.inflation,
      delta: s.economic.inflation - previousInflation,
    },
  };
  s = applyShockEffects(s);
  // Apply the final active turn before expiring a shock. New shocks start next turn.
  s = tickShocks(s);
  s = rollNewShock(s);
  s = updateStreaks(state, s);

  // Lame duck mode: apply per-turn penalties; game over when countdown reaches zero
  if (s.lameDuckMode) {
    s = applyLameDuckPenalty(s);
    if ((s.lameDuckTurnsRemaining ?? 0) <= 0) {
      return { ...s, isGameOver: true, gameOverReason: 'election_loss', score: calculateScore(s) };
    }
  }

  s = advanceArcPhase(s);

  const newCrises = detectCrises(s);
  if (newCrises.length > 0) {
    s = { ...s, activeCrises: [...s.activeCrises, ...newCrises] };
  }

  return settleScore(advanceCalendar(s));
}

// Ticks the coalition countdown and resets the per-turn independent support bonus
function tickCongress(s: GameState): GameState {
  const { coalitionTurnsRemaining } = s.congress;
  return {
    ...s,
    congress: {
      ...s.congress,
      coalitionTurnsRemaining:
        coalitionTurnsRemaining > 0 ? coalitionTurnsRemaining - 1 : coalitionTurnsRemaining,
      independentSupportBonus: 0,
    },
  };
}

// Applies the new inflation and keeps its breakdown for the UI
function applyInflation(s: GameState): GameState {
  const breakdown = calculateInflationBreakdown(s);
  const anchorTurns = Math.max(0, (s.disinflationAnchorTurns ?? 0) - 1);
  return {
    ...withEconomic(s, { inflation: breakdown.newInflation }),
    lastInflationBreakdown: breakdown,
    ...(s.disinflationAnchorTurns !== undefined ? { disinflationAnchorTurns: anchorTurns } : {}),
  };
}

function applyShockEffects(state: GameState): GameState {
  let s = state;
  for (const shock of s.activeShocks) {
    s = withPolitical(
      withEconomic(s, {
        marketConfidence: clamp(s.economic.marketConfidence + shock.marketConfidenceMod * 0.1, 0, 100),
        publicDeficit: clamp(s.economic.publicDeficit + shock.deficitMod * 0.1, 0, 100),
      }),
      { popularity: clamp(s.political.popularity + shock.popularityMod * 0.1, 0, 100) },
    );
  }
  return s;
}

function rollNewShock(s: GameState): GameState {
  const rng = createRng(s.seed + s.turn * 1000);
  const newShock = rollInternationalShock(s.turn, rng);
  return newShock ? { ...s, activeShocks: [...s.activeShocks, newShock] } : s;
}

// A good turn moves every key metric in the right direction compared with the previous turn
function isGoodTurn(prev: GameState, s: GameState): boolean {
  return (
    s.political.popularity >= prev.political.popularity &&
    s.political.socialStability >= prev.political.socialStability &&
    s.economic.marketConfidence >= prev.economic.marketConfidence &&
    s.economic.foreignReserves >= prev.economic.foreignReserves &&
    s.economic.inflation <= prev.economic.inflation &&
    s.economic.publicDeficit <= prev.economic.publicDeficit
  );
}

function updateStreaks(prev: GameState, state: GameState): GameState {
  const isLow = state.political.popularity < 5;
  const s = withPolitical(state, {
    popularityLowStreak: isLow ? state.political.popularityLowStreak + 1 : 0,
  });
  const isDeflating = s.economic.inflation < -10;
  return {
    ...s,
    deflationStreakTurns: isDeflating ? (s.deflationStreakTurns ?? 0) + 1 : 0,
    positiveStreak: isGoodTurn(prev, s) ? (s.positiveStreak ?? 0) + 1 : 0,
  };
}

function applyLameDuckPenalty(s: GameState): GameState {
  return {
    ...withPolitical(s, {
      popularity: clamp(s.political.popularity - 3, 0, 100),
      socialStability: clamp(s.political.socialStability - 2, 0, 100),
    }),
    lameDuckTurnsRemaining: (s.lameDuckTurnsRemaining ?? 0) - 1,
  };
}

// Advances the narrative arc phase of scenario runs
function advanceArcPhase(s: GameState): GameState {
  const arcs = s.activeScenario ? SCENARIO_ARCS[s.activeScenario] : undefined;
  if (!arcs) return s;
  const phase = s.scenarioArcPhase ?? 0;
  const currentPhase = arcs[phase];
  if (!currentPhase || s.turn <= currentPhase.maxTurn || phase >= arcs.length - 1) return s;
  return { ...s, scenarioArcPhase: phase + 1 };
}

function advanceCalendar(s: GameState): GameState {
  const calendar = calendarFor(s.activeScenario);
  const nextTurn = s.turn + 1;
  const turnsElapsed = nextTurn - 1; // turns completed
  const monthsElapsed = Math.floor(turnsElapsed / calendar.turnsPerMonth);
  const totalMonths = calendar.startMonth - 1 + monthsElapsed + (s.career?.completedTurns ?? 0);
  return {
    ...s,
    turn: nextTurn,
    currentMonth: (totalMonths % 12) + 1,
    currentYear: calendar.startYear + Math.floor(totalMonths / 12),
  };
}

function settleScore(s: GameState): GameState {
  const gameOverResult = checkGameOver(s);
  if (!gameOverResult) return { ...s, score: calculateScore(s) };
  return { ...s, isGameOver: true, gameOverReason: gameOverResult.reason, score: gameOverResult.score };
}

/** The bill a won popular consultation sends back to Congress, if there is one. */
export function retreatedLaw({ congress }: GameState): EventCard | undefined {
  return congress.consultaBonus && CARD_REGISTRY.get(congress.consultaBonus.lawId);
}

/** The draw depends on the indicators a press action moves, so the card it was taken on stays. */
function cardHeldByPress({ media: { lastPress }, turn }: GameState): ReturnType<typeof getCard> | null {
  return lastPress?.turn === turn ? getCard(lastPress.cardId) : null;
}

const SESSION_LAWS = 5;
const isSessionTurn = (turn: number): boolean => turn > 1 && turn % CONGRESS_SESSION_INTERVAL === 0;

/** A lifeline is guaranteed every N turns; when Congress sits that turn, it comes on the next one. */
function isLifelineDue(turn: number, every: number): boolean {
  const isDue = (at: number) => at > 1 && every < 99 && at % every === 0;
  return isDue(turn) || (isDue(turn - 1) && isSessionTurn(turn - 1));
}

export function drawNextCard(state: GameState): ReturnType<typeof drawCard> {
  if (isLowerOffice(state)) return drawCareerCard(state);
  const mod = DIFFICULTY_MODIFIERS[state.difficulty] ?? DIFFICULTY_MODIFIERS['normal']!;
  const rng = createRng(state.seed + state.turn * 777);
  const debateRound = getDebateRound(state);
  if (debateRound) return debateRound.card;
  if (state.turn === PRESIDENTIAL_ELECTION_TURN - 4) return getCard('pol_election_campaign');

  // Force presidential election card at turn 40
  if (state.turn === PRESIDENTIAL_ELECTION_TURN) {
    const elCard = CARD_REGISTRY.get('pol_election_result');
    if (elCard) return elCard;
  }

  const retreated = retreatedLaw(state);
  if (retreated) return retreated;

  // Every CONGRESS_SESSION_INTERVAL turns, force a rotating session law card; each run opens with another one
  if (isSessionTurn(state.turn)) {
    const session = Math.floor((state.turn - 1) / CONGRESS_SESSION_INTERVAL);
    const lawIndex = (session + state.seed) % SESSION_LAWS;
    const sessionLawId = `session_law_00${lawIndex + 1}`;
    const sessionCard = CARD_REGISTRY.get(sessionLawId);
    if (sessionCard) return sessionCard;
  }

  const forceLifeline = isLifelineDue(state.turn, mod.lifelineGuaranteeEvery);
  return cardHeldByPress(state) ?? drawCard(state, rng, forceLifeline);
}

/**
 * Returns the index of the choice with the lowest total negative impact.
 * Used by the easy-mode advisor (⭐ indicator).
 */
export function getSafestChoiceIndex(card: { choices: Array<{ effects: ChoiceEffect }> }): number {
  if (card.choices.length === 0) return 0;
  let safest = 0;
  let lowestDanger = Infinity;
  for (let i = 0; i < card.choices.length; i++) {
    const e = card.choices[i]!.effects;
    const danger =
      Math.min(0, e.popularityDelta ?? 0) * -1 +
      Math.min(0, e.stabilityDelta ?? 0) * -1 +
      Math.min(0, e.mediaCredibilityDelta ?? 0) * -1 +
      Math.min(0, e.marketConfidenceDelta ?? 0) * -1 +
      Math.min(0, e.currencyStrengthDelta ?? 0) * -1 +
      Math.min(0, e.foreignReservesDelta ?? 0) * -1 +
      Math.min(0, e.gdpGrowthDelta ?? 0) * -1 +
      Math.max(0, e.inflationDelta ?? 0) +
      Math.max(0, e.deficitDelta ?? 0);
    if (danger < lowestDanger) {
      lowestDanger = danger;
      safest = i;
    }
  }
  return safest;
}

/** Apply raw ChoiceEffect to a GameState with difficulty scaling. */
export function applyChoiceEffects(state: GameState, effects: ChoiceEffect): GameState {
  return applyEffects(state, effects);
}

function applyEffects(state: GameState, effects: ChoiceEffect): GameState {
  return applyWorldEffect(
    applySecurityEffect(applyNationalEffects(state, effects), effects.securityDelta),
    effects.world,
  );
}

function applyNationalEffects(state: GameState, effects: ChoiceEffect): GameState {
  const mod = DIFFICULTY_MODIFIERS[state.difficulty] ?? DIFFICULTY_MODIFIERS['normal']!;
  const m = mod.negativeEffectMultiplier;
  // Scale bad outcomes: negative deltas on "higher is better" vars, positive on "lower is better" vars
  const scaleNeg = (v: number | undefined) => (!v ? 0 : v < 0 ? v * m : v);
  // Price and fiscal moves are more volatile on harder modes and calmer on easy, in both directions.
  const scaleMacro = (v: number | undefined) => (v ?? 0) * m;
  const inflationDelta = scaleMacro(effects.inflationDelta);
  const deficitDelta = scaleMacro(effects.deficitDelta);

  // Kirchnerismo Boom: multiply positive economic effects by 1.5 for turns 1-8
  const kirchBoost = state.activeScenario === 'kirchnerismo_boom' && state.turn <= 8 ? 1.5 : 1.0;
  const kirchPos = (v: number | undefined): number => {
    if (!v) return 0;
    return v > 0 ? v * kirchBoost : v;
  };

  return {
    ...state,
    ...(effects.inflationDelta
      ? { pendingInflationBase: state.pendingInflationBase ?? state.economic.inflation }
      : {}),
    ...(inflationDelta + deficitDelta < 0 ? { disinflationAnchorTurns: DISINFLATION_ANCHOR_TURNS } : {}),
    political: {
      ...state.political,
      popularity: clamp(state.political.popularity + scaleNeg(effects.popularityDelta), 0, 100),
      socialStability: clamp(state.political.socialStability + scaleNeg(effects.stabilityDelta), 0, 100),
      mediaCredibility: clamp(
        state.political.mediaCredibility + scaleNeg(effects.mediaCredibilityDelta),
        0,
        100,
      ),
      emergencyDecreesUsed: state.political.emergencyDecreesUsed + (effects.emergencyDecreeDelta ?? 0),
    },
    economic: {
      ...state.economic,
      inflation: clamp(state.economic.inflation + inflationDelta, -20, 200),
      publicDeficit: clamp(state.economic.publicDeficit + deficitDelta, 0, 100),
      marketConfidence: clamp(
        state.economic.marketConfidence + kirchPos(scaleNeg(effects.marketConfidenceDelta)),
        0,
        100,
      ),
      currencyStrength: clamp(
        state.economic.currencyStrength + kirchPos(scaleNeg(effects.currencyStrengthDelta)),
        0,
        100,
      ),
      foreignReserves: clamp(
        state.economic.foreignReserves + kirchPos(scaleNeg(effects.foreignReservesDelta)),
        0,
        100,
      ),
      gdpGrowth: clamp(state.economic.gdpGrowth + kirchPos(scaleNeg(effects.gdpGrowthDelta)), -10, 10),
    },
    congress: {
      ...state.congress,
      governmentSeats: clamp(
        state.congress.governmentSeats + scaleNeg(effects.governmentSeatsDelta),
        0,
        TOTAL_SEATS,
      ),
      lawsPassedThisRun: state.congress.lawsPassedThisRun + (effects.lawsPassedDelta ?? 0),
    },
  };
}
