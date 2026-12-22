import { clamp } from '../utils.js';
import { combatModifier, muster, recruit } from './forces.js';
import { winChance } from './odds.js';
import { leadsRebels, shiftCareer } from './paths.js';
import type { ConquestActionError } from './rules.js';
import { shiftSupport, stepRng, withProvince } from './support.js';
import type { BattleSide, ConquestEventChoice, ConquestState } from './types.js';
import { civilWarStrongholds, declareCivilWar, defenderModifier, rebelBase, resolveBattle } from './war.js';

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

const REBELS_PER_CELL = 3;
/** Edge of coming out before anyone expects it. */
const SURPRISE = 1;
/** Share of a beaten garrison that changes sides. */
const DEFECTORS = 0.5;
/** Angry provinces join in: one point of edge for every step of unrest above the calm line. */
const CALM_UNREST = 35;
const UNREST_PER_EDGE = 10;
const MAX_CROWD_EDGE = 3;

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

/** Fighters the cells would put on the streets if the province rose now. */
export const risingFighters = ({ cells = 0 }: ConquestState): number => cells * REBELS_PER_CELL;

function crowdEdge(unrest: number): number {
  return clamp(Math.floor((unrest - CALM_UNREST) / UNREST_PER_EDGE), 0, MAX_CROWD_EDGE);
}

function risingSides(state: ConquestState): { rebels: BattleSide; troops: BattleSide } {
  const base = rebelBase(state);
  const garrison = state.provinces[base]!;
  const fighters = muster(garrison, risingFighters(state), 'rebels');
  return {
    rebels: {
      troops: fighters.troops,
      modifier: SURPRISE + crowdEdge(garrison.unrest) + combatModifier(fighters, base),
    },
    troops: { troops: garrison.troops, modifier: defenderModifier(garrison) },
  };
}

/** Chance that the province falls to the cells if they come out now. */
export function risingChance(state: ConquestState): number {
  const { rebels, troops } = risingSides(state);
  return winChance(rebels, troops);
}

/** The cells come out: they join a province that will rise with the party, or fight its garrison for it. */
function raiseCells(state: ConquestState): ConquestState {
  const base = rebelBase(state);
  const [rng, { cells: _cells, ...next }] = stepRng(state);
  if (civilWarStrongholds(state).includes(base))
    return withProvince(next, base, (p) => recruit(p, risingFighters(state), 'rebels'));
  const { rebels, troops } = risingSides(state);
  const { attackerWon: won, attackerLeft } = resolveBattle(rng, rebels, troops);
  const fought = won
    ? withProvince(next, base, (p) => ({
        force: 'resistance',
        ...muster(p, attackerLeft + Math.ceil(p.troops * DEFECTORS), 'rebels'),
      }))
    : next;
  return { ...fought, log: [...fought.log, { turn: state.turn, kind: 'rising', province: base, won }] };
}

/**
 * The player starts the civil war: the cells, if ready, fight for their province, and in a country
 * already at war the provinces the party governs rise with them. If nobody holds a province, the
 * player is left alone with a crushed uprising.
 */
export function startCivilWar(state: ConquestState): ConquestState {
  if (!cellsReady(state)) return declareCivilWar(state);
  const raised = raiseCells(state);
  const holds = raised.provinces[rebelBase(state)]!.force === 'resistance';
  if (!holds && !civilWarStrongholds(raised).length)
    return { ...raised, player: { ...raised.player, status: 'resistance' } };
  const { crisisTurns: _crisisTurns, ...war } = declareCivilWar(raised);
  return { ...war, warMode: true };
}
