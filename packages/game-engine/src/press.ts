import { applyCareerEffects, isLowerOffice } from './career.js';
import { DIFFICULTY_MODIFIERS, PRESIDENTIAL_ELECTION_TURN } from './constants.js';
import { applyCrisisExpressMultiplier } from './crisisExpress.js';
import { DEBATE_START_TURN } from './debate.js';
import { applyChoiceEffects } from './gameLoop.js';
import { PRESS_ACTION_CONFIG, PRESS_ACTIONS, PRESS_COOLDOWN_TURNS } from './media.js';
import type { PressAction, PressAftermath } from './media.js';
import type { ChoiceEffect, EventCard, GameState, NumericEffectKey } from './types.js';

export type PressStat =
  | 'popularity'
  | 'socialStability'
  | 'mediaCredibility'
  | 'marketConfidence'
  | 'publicDeficit'
  | 'support'
  | 'alliances'
  | 'budget'
  | 'integrity';

export interface PressChange {
  stat: PressStat;
  delta: number;
  isGood: boolean;
}

export interface PressRecord {
  turn: number;
  cardId: string;
  action: PressAction;
  changes: PressChange[];
}

export type PressBlock = { reason: 'cooldown'; turns: number } | { reason: 'electoralBan' | 'congress' };

export interface PressOption {
  action: PressAction;
  changes: PressChange[];
  aftermath: PressAftermath;
  /** The indicator that cannot pay for the action, if any. */
  lacking: PressStat | null;
}

interface StatReader {
  stat: PressStat;
  effect: NumericEffectKey;
  read: (state: GameState) => number;
  lowerIsBetter?: boolean;
}

const NATIONAL_STATS: StatReader[] = [
  { stat: 'popularity', effect: 'popularityDelta', read: (s) => s.political.popularity },
  { stat: 'socialStability', effect: 'stabilityDelta', read: (s) => s.political.socialStability },
  { stat: 'mediaCredibility', effect: 'mediaCredibilityDelta', read: (s) => s.political.mediaCredibility },
  { stat: 'marketConfidence', effect: 'marketConfidenceDelta', read: (s) => s.economic.marketConfidence },
  {
    stat: 'publicDeficit',
    effect: 'deficitDelta',
    read: (s) => s.economic.publicDeficit,
    lowerIsBetter: true,
  },
];

const CAREER_STATS: StatReader[] = [
  { stat: 'support', effect: 'popularityDelta', read: (s) => s.political.popularity },
  { stat: 'alliances', effect: 'careerAlliancesDelta', read: (s) => s.career!.alliances },
  { stat: 'budget', effect: 'careerBudgetDelta', read: (s) => s.career!.budget },
  { stat: 'integrity', effect: 'careerIntegrityDelta', read: (s) => s.career!.integrity },
];

const effectsOf = (state: GameState, action: PressAction) =>
  PRESS_ACTION_CONFIG[action][isLowerOffice(state) ? 'lowerOffice' : 'president'];

const statsOf = (state: GameState) => (isLowerOffice(state) ? CAREER_STATS : NATIONAL_STATS);

function applyEffects(state: GameState, effects: ChoiceEffect, crisisExpress: boolean): GameState {
  if (isLowerOffice(state)) return applyCareerEffects(state, effects);
  const after = applyChoiceEffects(state, effects);
  return crisisExpress ? applyCrisisExpressMultiplier(state, after) : after;
}

function describeChanges(before: GameState, after: GameState): PressChange[] {
  return statsOf(before)
    .map(({ stat, read, lowerIsBetter }) => {
      const delta = read(after) - read(before);
      return { stat, delta, isGood: lowerIsBetter ? delta < 0 : delta > 0 };
    })
    .filter(({ delta }) => delta !== 0);
}

/** A cost has to be paid in full: an indicator already at its limit would make the action free. */
function findLackingStat(after: GameState, effects: ChoiceEffect): PressStat | null {
  const lacking = statsOf(after).find(({ effect, read, lowerIsBetter }) => {
    const delta = effects[effect] ?? 0;
    return lowerIsBetter ? delta > 0 && read(after) >= 100 : delta < 0 && read(after) <= 0;
  });
  return lacking?.stat ?? null;
}

function scaledAftermath(state: GameState, action: PressAction): PressAftermath {
  const { popularityPerTurn, turns } = PRESS_ACTION_CONFIG[action].aftermath;
  const { negativeEffectMultiplier } = DIFFICULTY_MODIFIERS[state.difficulty]!;
  return {
    popularityPerTurn:
      popularityPerTurn < 0 ? popularityPerTurn * negativeEffectMultiplier : popularityPerTurn,
    turns,
  };
}

/** Why no press action can be taken while this card waits, or null. */
export function pressBlock(state: GameState, card: EventCard): PressBlock | null {
  const { lastPress } = state.media;
  const turns = lastPress ? lastPress.turn + PRESS_COOLDOWN_TURNS - state.turn : 0;
  if (turns > 0) return { reason: 'cooldown', turns };
  if (isLowerOffice(state)) return null;
  if (state.turn >= DEBATE_START_TURN && state.turn <= PRESIDENTIAL_ELECTION_TURN)
    return { reason: 'electoralBan' };
  return card.isLaw ? { reason: 'congress' } : null;
}

export function pressOptions(state: GameState, crisisExpress = false): PressOption[] {
  return PRESS_ACTIONS.map((action) => {
    const effects = effectsOf(state, action);
    const after = applyEffects(state, effects, crisisExpress);
    return {
      action,
      changes: describeChanges(state, after),
      aftermath: scaledAftermath(state, action),
      lacking: findLackingStat(after, effects),
    };
  });
}

export function applyPressAction(
  state: GameState,
  card: EventCard,
  action: PressAction,
  crisisExpress = false,
): GameState {
  const effects = effectsOf(state, action);
  const after = applyEffects(state, effects, crisisExpress);
  if (pressBlock(state, card) || findLackingStat(after, effects))
    throw new Error(`Press action ${action} is not available on turn ${state.turn}`);
  const { popularityPerTurn, turns } = scaledAftermath(state, action);
  return {
    ...after,
    media: {
      ...after.media,
      activeSpins: [
        ...after.media.activeSpins,
        { id: `press_${state.turn}_${action}`, turnsRemaining: turns, popularityMod: popularityPerTurn },
      ],
      lastPress: { turn: state.turn, cardId: card.id, action, changes: describeChanges(state, after) },
    },
  };
}
