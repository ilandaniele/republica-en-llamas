import { clamp } from '../utils.js';
import { leadsRebels, shiftCareer } from './paths.js';
import type { ConquestActionError } from './rules.js';
import { shiftSupport, stepRng, withProvince } from './support.js';
import type { ConquestEventChoice, ConquestState } from './types.js';
import { rebelBase } from './war.js';

/** Secret cells the player needs before the province can rise. */
export const CELLS_TO_RISE = 4;
/** What each cell costs its organiser. */
export const CELL_EFFECT = { funds: -20, heat: 12 } as const satisfies ConquestEventChoice;
/** What happens to the organiser when the police find the cells. */
export const EXPOSURE_EFFECT = {
  funds: -20,
  renown: -12,
  heat: 20,
  support: -5,
} as const satisfies ConquestEventChoice;

const BASE_RISK = 0.2;
const RISK_PER_CELL = 0.05;
const HEAT_PER_CERTAINTY = 300;
const UNREST_PER_COVER = 400;
const SECURITY_PER_COVER = 500;
const MIN_RISK = 0.05;
const MAX_RISK = 0.75;

export const cellsReady = ({ cells = 0 }: ConquestState): boolean => cells >= CELLS_TO_RISE;

/** Why the player cannot set up another secret cell, or null. */
export function cellsError(state: ConquestState): ConquestActionError | null {
  if (state.player.status !== 'active') return 'not_active';
  if (!leadsRebels(state.player)) return 'rebels_need_leader';
  if (cellsReady(state)) return 'cells_ready';
  if (state.provinces[rebelBase(state)]!.force !== 'state') return 'enemy_troops';
  return state.player.funds < -CELL_EFFECT.funds ? 'needs_funds' : null;
}

export function organizeCell(state: ConquestState): ConquestState {
  return { ...state, cells: (state.cells ?? 0) + 1, player: shiftCareer(state.player, CELL_EFFECT) };
}

export function disbandError({ cells, player }: ConquestState): ConquestActionError | null {
  if (player.status !== 'active') return 'not_active';
  return cells ? null : 'no_cells';
}

/** Sends the cells home: nothing comes back, and nothing is left to find. */
export function disbandCells(state: ConquestState): ConquestState {
  const { cells: _cells, ...quiet } = state;
  return quiet;
}

/**
 * Chance that the police find the cells this turn: more cells and heat give them away, an angry
 * province and good bodyguards cover for them.
 */
export function exposureRisk(state: ConquestState): number {
  const { cells = 0, player } = state;
  if (!cells) return 0;
  const { unrest } = state.provinces[rebelBase(state)]!;
  const trail = BASE_RISK + cells * RISK_PER_CELL + player.heat / HEAT_PER_CERTAINTY;
  const cover = unrest / UNREST_PER_COVER + player.security / SECURITY_PER_COVER;
  return clamp(trail - cover, MIN_RISK, MAX_RISK);
}

function exposeCells(state: ConquestState): ConquestState {
  const { party } = state.player;
  const base = rebelBase(state);
  const raided = withProvince(state, base, (p) =>
    party ? { support: shiftSupport(p.support, party, EXPOSURE_EFFECT.support) } : {},
  );
  return {
    ...raided,
    player: shiftCareer(raided.player, EXPOSURE_EFFECT),
    log: [...raided.log, { turn: state.turn, kind: 'cells_exposed', province: base }],
  };
}

/** End of turn for the secret cells: the police may find them, and power or defeat dissolves them. */
export function runCells(state: ConquestState): ConquestState {
  const { cells, ...dissolved } = state;
  if (!cells) return state;
  const { status, office } = state.player;
  if (status !== 'active' || office === 'presidente') return dissolved;
  const [rng, next] = stepRng(state);
  if (rng() >= exposureRisk(state)) return next;
  return exposeCells({ ...dissolved, rngStep: next.rngStep });
}
