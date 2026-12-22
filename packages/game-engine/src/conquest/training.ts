import { clamp } from '../utils.js';
import { COSTS, TROOPS_PER_TRAINING } from './constants.js';
import { recruit } from './forces.js';
import { shiftSupport, withProvince } from './support.js';
import type { ConquestEventChoice, ConquestState, UnitType } from './types.js';

/** Arming a country at peace costs more, scares the province and hands the opposition an argument. */
export const PEACE_TRAINING = { funds: -25, support: -3, unrest: 4 } as const satisfies ConquestEventChoice;

export function trainingCost({ warMode }: Pick<ConquestState, 'warMode'>): number {
  return warMode ? COSTS.train : -PEACE_TRAINING.funds;
}

export function applyTraining(state: ConquestState, province: string, unit: UnitType): ConquestState {
  const { player, warMode } = state;
  const trained = withProvince(state, province, (p) => recruit(p, TROOPS_PER_TRAINING, unit));
  const paid = { ...trained, player: { ...player, funds: player.funds - trainingCost(state) } };
  if (warMode) return paid;
  return withProvince(paid, province, (p) => ({
    unrest: clamp(p.unrest + PEACE_TRAINING.unrest, 0, 100),
    ...(player.party && { support: shiftSupport(p.support, player.party, PEACE_TRAINING.support) }),
  }));
}
