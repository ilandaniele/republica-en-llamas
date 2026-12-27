import { CAPITAL, COUP_UNREST, CRISIS_PROVINCES, REBELLION_UNREST, REVOLT_UNREST } from './constants.js';
import { isRunawayEconomy } from './economy.js';
import type { ConquestProvince, ConquestState, UnrestLevel } from './types.js';

/** Unrest at which each step of the ladder starts, hottest first. */
export const UNREST_LADDER: readonly { level: UnrestLevel; from: number }[] = [
  { level: 'revolt', from: REVOLT_UNREST },
  { level: 'riot', from: REBELLION_UNREST },
  { level: 'protest', from: 35 },
  { level: 'calm', from: 0 },
];

/** How far a province has climbed from calm streets to open revolt. */
export function unrestLevel({ unrest }: Pick<ConquestProvince, 'unrest'>): UnrestLevel {
  return UNREST_LADDER.find(({ from }) => unrest >= from)?.level ?? 'calm';
}

/** A runaway economy needs fewer provinces on the brink to tip the country into war. */
export const RUNAWAY_CRISIS_PROVINCES = 4;

/** Provinces hot enough to rise up. */
export const provincesOnTheBrink = (state: ConquestState) =>
  Object.values(state.provinces).filter((province) => province.unrest >= REBELLION_UNREST).length;

/**
 * True when the country has come apart: many provinces near revolt, fewer when the economy is out of
 * control, or the capital near a coup.
 */
export function inCrisis(state: ConquestState): boolean {
  const limit = isRunawayEconomy(state) ? RUNAWAY_CRISIS_PROVINCES : CRISIS_PROVINCES;
  return provincesOnTheBrink(state) >= limit || (state.provinces[CAPITAL]?.unrest ?? 0) >= COUP_UNREST;
}

/** Trouble the neighbours notice: war, a runaway economy or several provinces rioting. */
export function isTroubled(state: ConquestState): boolean {
  return (
    !!state.economy &&
    (state.warMode || isRunawayEconomy(state) || provincesOnTheBrink(state) >= RUNAWAY_CRISIS_PROVINCES)
  );
}
