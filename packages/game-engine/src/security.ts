import type { ChoiceEffect, Difficulty, EventCard, GameState } from './types.js';
import { DIFFICULTY_MODIFIERS } from './constants.js';
import { clamp, createRng } from './utils.js';

export type AttackOutcome = 'foiled' | 'wounded' | 'killed';

export interface AttackResolution {
  outcome: AttackOutcome;
  effects: ChoiceEffect;
}

export const STARTING_SECURITY: Record<Difficulty, number> = {
  easy: 75,
  normal: 65,
  hard: 55,
  crisis: 45,
};

/** Below this the threat-warning card can appear and the meter turns critical. */
export const SECURITY_CRITICAL = 25;
/** Attacks are foiled at or above this effective security. */
export const SECURITY_FOIL_THRESHOLD = 50;
/** An attack is fatal only below this effective security, and only after the warning was shown. */
export const SECURITY_FATAL_THRESHOLD = 12;
export const THREAT_WARNING_CARD_ID = 'sec_threat_warning';

const ATTACK_JITTER = 5;

const OUTCOME_EFFECTS: Record<Exclude<AttackOutcome, 'killed'>, ChoiceEffect> = {
  foiled: { popularityDelta: 6, stabilityDelta: 3, securityDelta: 5 },
  wounded: {
    popularityDelta: -4,
    stabilityDelta: -8,
    marketConfidenceDelta: -6,
    securityDelta: 10,
    world: { injuredDelta: 40 },
  },
};

export function presidentialSecurityOf(state: GameState): number {
  return state.political.presidentialSecurity ?? STARTING_SECURITY[state.difficulty];
}

function withSecurity(state: GameState, value: number): GameState {
  return { ...state, political: { ...state.political, presidentialSecurity: clamp(value, 0, 100) } };
}

export function securityDecay(state: GameState): number {
  const { popularity, socialStability } = state.political;
  const crime = state.world?.crime ?? 0;
  return (
    Math.max(0, 30 - popularity) * 0.05 +
    Math.max(0, crime - 50) * 0.04 +
    Math.max(0, 40 - socialStability) * 0.04
  );
}

export function tickSecurity(state: GameState): GameState {
  return withSecurity(state, presidentialSecurityOf(state) - securityDecay(state));
}

export function applySecurityEffect(state: GameState, delta: number | undefined): GameState {
  if (!delta) return state;
  const multiplier = (DIFFICULTY_MODIFIERS[state.difficulty] ?? DIFFICULTY_MODIFIERS['normal']!)
    .negativeEffectMultiplier;
  return withSecurity(state, presidentialSecurityOf(state) + (delta < 0 ? delta * multiplier : delta));
}

/** Draw-weight multiplier for attack cards: rare with a strong custody, frequent when exposed in a violent country. */
export function attackWeightMultiplier(state: GameState): number {
  const exposure = (100 - presidentialSecurityOf(state)) / 50;
  const crime = state.world?.crime ?? 35;
  return clamp(exposure * exposure * (0.5 + crime / 100), 0.05, 6);
}

export function meetsSecurityCondition(card: EventCard, state: GameState): boolean {
  return card.maxSecurity === undefined || presidentialSecurityOf(state) < card.maxSecurity;
}

function wasWarned(state: GameState): boolean {
  return state.cardCooldowns[THREAT_WARNING_CARD_ID] !== undefined;
}

/** Deterministic for a given state: seeded jitter keeps server replays identical. */
export function resolveAttack(state: GameState): AttackResolution {
  const jitter = (createRng(state.seed + state.turn * 4241)() * 2 - 1) * ATTACK_JITTER;
  const effective = presidentialSecurityOf(state) + jitter;
  if (effective >= SECURITY_FOIL_THRESHOLD) return { outcome: 'foiled', effects: OUTCOME_EFFECTS.foiled };
  if (effective < SECURITY_FATAL_THRESHOLD && wasWarned(state)) return { outcome: 'killed', effects: {} };
  return { outcome: 'wounded', effects: OUTCOME_EFFECTS.wounded };
}
