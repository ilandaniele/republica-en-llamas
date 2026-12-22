import { clamp } from '../utils.js';
import { CAPITAL } from './constants.js';
import { combatModifier, muster, recruit } from './forces.js';
import { winChance } from './odds.js';
import { stepRng, withProvince } from './support.js';
import type { BattleSide, ConquestProvince, ConquestState } from './types.js';
import { cellsReady } from './uprising.js';
import {
  civilWarStrongholds,
  declareCivilWar,
  defenderModifier,
  rebelBase,
  resolveBattle,
  risingGarrison,
} from './war.js';

const REBELS_PER_CELL = 3;
/** Share of a beaten garrison that changes sides. */
const DEFECTORS = 0.5;

/**
 * Unrest from which a province sides with an uprising, a point of edge for each step above it; a
 * content one turns on the rebels faster than an angry one helps them.
 */
const CALM_UNREST = 35;
const ANGRY_STEP = 10;
const CONTENT_STEP = 5;
const CROWD_EDGE = { worst: -4, best: 3 };
/** Party support in the province at which its militants, and then half the town, join in. */
const MILITANT_SUPPORT = [30, 60] as const;
/** Renown of a leader whose name alone brings people out. */
const FAMOUS_RENOWN = 70;

/** Party support from which an angry neighbour rises along with the player's province. */
const NEIGHBOUR_SUPPORT = 25;

/** The figures a player works towards before rising. */
export const RISING_CONDITIONS = {
  calmUnrest: CALM_UNREST,
  militants: MILITANT_SUPPORT[0],
  majority: MILITANT_SUPPORT[1],
  famous: FAMOUS_RENOWN,
  neighbour: NEIGHBOUR_SUPPORT,
} as const;

/** What tips the first battle besides numbers: the province's anger and the player's preparation. */
export interface RisingEdge {
  unrest: number;
  militancy: number;
  renown: number;
}

function crowdEdge(unrest: number): number {
  const over = unrest - CALM_UNREST;
  const steps = over < 0 ? Math.floor(over / CONTENT_STEP) : Math.floor(over / ANGRY_STEP);
  return clamp(steps, CROWD_EDGE.worst, CROWD_EDGE.best);
}

const partySupport = ({ player }: ConquestState, { support }: ConquestProvince): number =>
  player.party ? support[player.party] : 0;

export function risingEdge(state: ConquestState): RisingEdge {
  const base = state.provinces[rebelBase(state)]!;
  const support = partySupport(state, base);
  return {
    unrest: crowdEdge(base.unrest),
    militancy: MILITANT_SUPPORT.filter((needed) => support >= needed).length,
    renown: state.player.renown >= FAMOUS_RENOWN ? 1 : 0,
  };
}

/** Fighters the cells would put on the streets if the province rose now. */
export const risingFighters = ({ cells = 0 }: ConquestState): number => cells * REBELS_PER_CELL;

/** Neighbours that would rise too if the player's province falls: angry, and with the party strong there. */
export function risingNeighbours(state: ConquestState): string[] {
  return state.provinces[rebelBase(state)]!.adjacent.filter((id) => {
    const province = state.provinces[id]!;
    return (
      id !== CAPITAL &&
      province.force === 'state' &&
      state.held?.[id] !== false &&
      province.unrest >= CALM_UNREST &&
      partySupport(state, province) >= NEIGHBOUR_SUPPORT
    );
  });
}

function risingSides(state: ConquestState): { rebels: BattleSide; troops: BattleSide } {
  const base = rebelBase(state);
  const garrison = state.provinces[base]!;
  const fighters = muster(garrison, risingFighters(state), 'rebels');
  const { unrest, militancy, renown } = risingEdge(state);
  return {
    rebels: {
      troops: fighters.troops,
      modifier: unrest + militancy + renown + combatModifier(fighters, base),
    },
    troops: { troops: garrison.troops, modifier: defenderModifier(garrison) },
  };
}

/** Chance that the province falls to the cells if they come out now. */
export function risingChance(state: ConquestState): number {
  const { rebels, troops } = risingSides(state);
  return winChance(rebels, troops);
}

/** The fall of the province sets off the neighbours that were waiting for it. */
function spreadRising(state: ConquestState): ConquestState {
  return risingNeighbours(state).reduce((next, id) => {
    const risen = withProvince(next, id, (p) => ({ force: 'resistance', ...risingGarrison(p) }));
    return { ...risen, log: [...risen.log, { turn: state.turn, kind: 'joined', province: id }] };
  }, state);
}

/** The cells come out: they join a province that will rise with the party, or fight its garrison for it. */
function raiseCells(state: ConquestState): ConquestState {
  const base = rebelBase(state);
  const [rng, { cells: _cells, ...next }] = stepRng(state);
  if (civilWarStrongholds(state).includes(base))
    return spreadRising(withProvince(next, base, (p) => recruit(p, risingFighters(state), 'rebels')));
  const { rebels, troops } = risingSides(state);
  const { attackerWon: won, attackerLeft } = resolveBattle(rng, rebels, troops);
  const logged: ConquestState = {
    ...next,
    log: [...next.log, { turn: state.turn, kind: 'rising', province: base, won }],
  };
  if (!won) return logged;
  return spreadRising(
    withProvince(logged, base, (p) => ({
      force: 'resistance',
      ...muster(p, attackerLeft + Math.ceil(p.troops * DEFECTORS), 'rebels'),
    })),
  );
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
