import type { ChoiceEffect, GameState } from './types.js';
import { clamp } from './utils.js';

export const PRESS_ACTIONS = ['conference', 'campaign', 'blackout', 'transparency'] as const;
export type PressAction = (typeof PRESS_ACTIONS)[number];

export const PRESS_COOLDOWN_TURNS = 4;

/** What the coverage keeps doing to approval at the end of each of the next turns. */
export interface PressAftermath {
  popularityPerTurn: number;
  turns: number;
}

interface PressActionConfig {
  president: ChoiceEffect;
  lowerOffice: ChoiceEffect;
  aftermath: PressAftermath;
}

export const PRESS_ACTION_CONFIG: Record<PressAction, PressActionConfig> = {
  conference: {
    president: { popularityDelta: 5, stabilityDelta: 2, mediaCredibilityDelta: -6 },
    lowerOffice: { popularityDelta: 6, careerAlliancesDelta: -2 },
    aftermath: { popularityPerTurn: -1, turns: 2 },
  },
  campaign: {
    president: { popularityDelta: 8, mediaCredibilityDelta: -10, deficitDelta: 5 },
    lowerOffice: { popularityDelta: 8, careerBudgetDelta: -3, careerIntegrityDelta: -2 },
    aftermath: { popularityPerTurn: -2, turns: 2 },
  },
  blackout: {
    president: { popularityDelta: -4, stabilityDelta: 8, mediaCredibilityDelta: -12 },
    lowerOffice: { popularityDelta: -2, careerAlliancesDelta: 3, careerIntegrityDelta: -6 },
    aftermath: { popularityPerTurn: -1, turns: 3 },
  },
  transparency: {
    president: {
      popularityDelta: -4,
      stabilityDelta: -2,
      mediaCredibilityDelta: 12,
      marketConfidenceDelta: 4,
    },
    lowerOffice: { popularityDelta: -1, careerAlliancesDelta: -4, careerIntegrityDelta: 5 },
    aftermath: { popularityPerTurn: 1, turns: 3 },
  },
};

export function isPressAction(value: unknown): value is PressAction {
  return PRESS_ACTIONS.some((action) => action === value);
}

export function tickMediaEffects(state: GameState): GameState {
  const { activeSpins } = state.media;
  if (activeSpins.length === 0) return state;
  const popularityDelta = activeSpins.reduce((total, spin) => total + spin.popularityMod, 0);
  return {
    ...state,
    political: {
      ...state.political,
      popularity: clamp(state.political.popularity + popularityDelta, 0, 100),
    },
    media: {
      ...state.media,
      activeSpins: activeSpins
        .map((spin) => ({ ...spin, turnsRemaining: spin.turnsRemaining - 1 }))
        .filter((spin) => spin.turnsRemaining > 0),
    },
  };
}
