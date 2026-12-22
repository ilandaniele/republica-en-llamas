import { inCrisis } from './crisis.js';
import type { ConquestState, CrisisStage } from './types.js';

/** Turns the country spends on the brink, with warnings, before a game that began at peace goes to war. */
export const WAR_COUNTDOWN = 5;

/** Unrest each turn on the brink adds to every province's resting point: a crisis nobody handles feeds itself. */
const CRISIS_MOMENTUM = 7;

/** The warning given on each turn of the countdown. */
const STAGES: readonly CrisisStage[] = ['protests', 'riots', 'riots', 'siege', 'siege'];

/** The current warning, or null while the country is calm or already at war. */
export function crisisStage({ warMode, crisisTurns = 0 }: ConquestState): CrisisStage | null {
  return warMode || !crisisTurns ? null : STAGES[Math.min(crisisTurns, STAGES.length) - 1]!;
}

/** Turns left before war if nothing calms the country down. */
export function turnsUntilWar({ crisisTurns = 0 }: ConquestState): number {
  return Math.max(1, WAR_COUNTDOWN + 1 - crisisTurns);
}

export function crisisPressure({ warMode, crisisTurns = 0 }: ConquestState): number {
  return warMode ? 0 : crisisTurns * CRISIS_MOMENTUM;
}

/**
 * War needs a crisis that lasts: each turn in crisis brings it one step closer, with a warning, and
 * each calmer turn takes one step back.
 */
export function runCollapse(state: ConquestState): ConquestState {
  if (state.warMode) return state;
  const { crisisTurns = 0, ...calm } = state;
  const turns = Math.max(0, crisisTurns + (inCrisis(state) ? 1 : -1));
  if (!turns) return calm;
  if (turns > WAR_COUNTDOWN)
    return { ...calm, warMode: true, log: [...state.log, { turn: state.turn, kind: 'war_outbreak' }] };
  const next = { ...calm, crisisTurns: turns };
  const stage = crisisStage(next)!;
  return turns > crisisTurns && stage !== crisisStage(state)
    ? { ...next, log: [...state.log, { turn: state.turn, kind: 'crisis', stage }] }
    : next;
}
