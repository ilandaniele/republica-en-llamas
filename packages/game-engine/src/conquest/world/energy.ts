import { clamp } from '../../utils.js';
import type { ConquestAction, ConquestState } from '../types.js';

export const MAX_ENERGY = 100;
/** Below it the player is worn out and the screen says so. */
export const TIRED = 30;
/** What a night gives back, and what each action nobody asked of the player adds to it. */
const NIGHT = 18;
const IDLE_ACTION = 8;
/** What a whole action spent resting gives back. */
export const REST_GAIN = 35;
/** Nobody thinks of lying down while they are fresh. */
const FRESH = 80;

/** What the everyday orders take out of the player; the ones that are missing tire nobody. */
const EFFORT: Partial<Record<ConquestAction['type'], number>> = {
  work: 12,
  fundraise: 8,
  militate: 8,
  campaign: 10,
  march: 8,
  volunteer: 8,
};

/** What the player has left; whoever comes from an older save is rested, and nobody tires outside the living world. */
export const energyOf = ({ world }: ConquestState): number => world?.energy ?? MAX_ENERGY;

export const isFresh = (state: ConquestState): boolean => energyOf(state) > FRESH;

export const effortOf = ({ world }: ConquestState, { type }: ConquestAction): number =>
  world ? (EFFORT[type] ?? 0) : 0;

export const isTooTired = (state: ConquestState, effort: number): boolean => energyOf(state) < effort;

export function shiftEnergy(state: ConquestState, amount: number): ConquestState {
  if (!state.world || !amount) return state;
  const energy = clamp(energyOf(state) + amount, 0, MAX_ENERGY);
  return { ...state, world: { ...state.world, energy } };
}

/** A night's sleep, better for whoever did not fill the day. */
export const sleep = (state: ConquestState, idleActions: number): ConquestState =>
  shiftEnergy(state, NIGHT + idleActions * IDLE_ACTION);
