import { CAPITAL, COSTS, REBEL_LEADER_RENOWN } from './constants.js';
import { playGame } from './pathSimulation.js';
import type { SimulatedStart } from './pathSimulation.js';
import { conquestActionError } from './rules.js';
import { nextAction, seedRange, share } from './simulation.js';
import type { ActionPlanner } from './simulation.js';
import type { ConquestAction, ConquestLogEntry, ConquestState } from './types.js';
import { risingChance } from './rising.js';
import { CELLS_TO_RISE, cellsReady, exposureRisk } from './uprising.js';
import { rebelBase } from './war.js';
import { withProvince } from './support.js';

/** Odds a careful plotter wants before coming out. */
const GOOD_ODDS = 0.5;
/** Troops over the garrison the resistance wants before it attacks. */
const SAFE_MARGIN = 8;
/** Turns of peace the plotter needs ahead for the war to pay off. */
const LAST_PLOTTING_TURN = 28;
const SAFE_SECURITY = 60;

/** Funds that pay for every cell in two turns and for the first militias. */
const WAR_CHEST = 80;

/** Marches between a province and the capital. */
export function distancesToCapital({ provinces }: Pick<ConquestState, 'provinces'>): Record<string, number> {
  const distances: Record<string, number> = { [CAPITAL]: 0 };
  const queue = [CAPITAL];
  for (const id of queue) {
    for (const next of provinces[id]!.adjacent) {
      if (next in distances) continue;
      distances[next] = distances[id]! + 1;
      queue.push(next);
    }
  }
  return distances;
}

/** The resistance marches on the capital through its largest force, and trains when it cannot win. */
function warAction(state: ConquestState): ConquestAction {
  const { provinces, player } = state;
  const distances = distancesToCapital(state);
  const front = Object.values(provinces)
    .filter((p) => p.force === 'resistance')
    .sort((a, b) => b.troops - a.troops || distances[a.id]! - distances[b.id]!)[0]!;
  const target = front.adjacent
    .map((id) => provinces[id]!)
    .filter((p) => distances[p.id]! < distances[front.id]!)
    .sort((a, b) => a.troops - b.troops)[0];
  const column = front.troops - 1;
  if (target && column > target.troops + SAFE_MARGIN)
    return { type: 'move_troops', from: front.id, to: target.id, amount: column };
  return player.funds >= COSTS.train
    ? { type: 'train_troops', province: front.id, unit: 'rebels' }
    : { type: 'fundraise' };
}

/** Stays out of office, builds a name, plants the cells and rises as soon as the numbers look good. */
const plotUprising: ActionPlanner = (state) => {
  if (state.player.status === 'resistance') return warAction(state);
  if (state.player.office !== 'civilian' || state.player.renown === 0) return nextAction(state);
  if (cellsReady(state) && risingChance(state) >= GOOD_ODDS) return { type: 'civil_war' };
  if (state.turn > LAST_PLOTTING_TURN && !state.cells) return nextAction(state);
  const cell: ConquestAction = { type: 'organize_cell' };
  const saved = state.cells || state.player.funds >= WAR_CHEST;
  if (saved && !conquestActionError(state, cell)) return cell;
  const career = nextAction(state);
  if (career.type !== 'run_for_office') return career;
  return state.player.renown < 40 ? { type: 'militate', province: state.player.home } : { type: 'fundraise' };
};

/** Odds, once prepared, for which the patient plotter keeps working for the uprising. */
const PROMISING_ODDS = 0.25;
/** Odds, once prepared, for which the patient plotter gives up on a career. */
const RIPE_ODDS = 0.45;
/** Party support at home, and in a neighbour, that the patient plotter works for. */
const HOME_WORK = 45;
/** Funds for the cells and a first draft of militias. */
const PLOT_CHEST = 90;
/** Risk of being found, with every cell in place, that the patient plotter puts up with. */
const BEARABLE_RISK = 0.45;

/** The province as it would be with the cells planted and the party at work there. */
function prepared(state: ConquestState): ConquestState {
  const { party } = state.player;
  const base = rebelBase(state);
  const ready = { ...state, cells: CELLS_TO_RISE };
  if (!party) return ready;
  return withProvince(ready, base, (p) => ({
    support: { ...p.support, [party]: Math.max(HOME_WORK, p.support[party]) },
  }));
}

const isPromising = (state: ConquestState): boolean =>
  state.turn <= LAST_PLOTTING_TURN && risingChance(prepared(state)) >= PROMISING_ODDS;

/** Works for the uprising in the open: a name, militants at home and next door, and money. */
function prepare(state: ConquestState): ConquestAction {
  const { party, renown, security, funds } = state.player;
  if (!party) return nextAction(state);
  if (security < SAFE_SECURITY && funds >= COSTS.security) return { type: 'hire_security' };
  const base = rebelBase(state);
  const support = (id: string) => state.provinces[id]!.support[party];
  if (support(base) < HOME_WORK) return { type: 'militate', province: base };
  if (renown >= REBEL_LEADER_RENOWN) return { type: 'fundraise' };
  const next = state.provinces[base]!.adjacent.filter((id) => id !== CAPITAL).reduce((best, id) =>
    support(id) < support(best) ? best : id,
  );
  return { type: 'militate', province: support(next) < HOME_WORK ? next : base };
}

/** Prepares in the open while the province could follow, plots once strong, and goes back to a career if not. */
const waitForTheMoment: ActionPlanner = (state) => {
  const { player, cells } = state;
  if (player.status === 'resistance') return warAction(state);
  const promising = isPromising(state);
  if (cellsReady(state) && risingChance(state) >= RIPE_ODDS) return { type: 'civil_war' };
  const ready = { ...state, cells: CELLS_TO_RISE };
  if (cells && (!promising || exposureRisk(ready) > BEARABLE_RISK)) return { type: 'disband_cells' };
  if (!promising || player.office !== 'civilian') return nextAction(state);
  const cell: ConquestAction = { type: 'organize_cell' };
  const strong = cells || (player.funds >= PLOT_CHEST && risingChance(ready) >= RIPE_ODDS);
  return strong && !conquestActionError(state, cell) ? cell : prepare(state);
};

export const PLOTTERS = { reckless: plotUprising, patient: waitForTheMoment } as const;

export interface UprisingBalance {
  /** Share of games where the police found the cells at least once, and that rose. */
  exposed: number;
  rose: number;
  /** Among the games that rose: won the first battle, took the capital, scored over the plain career. */
  wonBattle: number;
  tookCapital: number;
  beatCareer: number;
  /** Mean final points of the games that rose, and of the career on their seeds. */
  score: number;
  careerScore: number;
  /** The same means over every seed, risen or not: what choosing this plan is worth. */
  planScore: number;
  planCareerScore: number;
}

/** How plotting ends for a bot, against the same seeds playing the plain career. */
export function uprisingBalance(
  plotter: keyof typeof PLOTTERS,
  runs: number,
  start?: SimulatedStart,
  firstSeed = 1,
): UprisingBalance {
  const seeds = seedRange(runs, firstSeed);
  const games = new Map(seeds.map((seed) => [seed, playGame(seed, PLOTTERS[plotter], start)]));
  const has = (seed: number, test: (entry: ConquestLogEntry) => boolean) => games.get(seed)!.log.some(test);
  const risen = seeds.filter((seed) => has(seed, ({ kind }) => kind === 'rising'));
  const careers = new Map(seeds.map((seed) => [seed, playGame(seed, nextAction, start).score]));
  const mean = (over: number[], value: (seed: number) => number) =>
    over.reduce((sum, seed) => sum + value(seed), 0) / (over.length || 1);
  const among = (hit: (seed: number) => boolean) => mean(risen, (seed) => Number(hit(seed)));
  const score = (seed: number) => games.get(seed)!.score;
  const careerScore = (seed: number) => careers.get(seed)!;
  return {
    exposed: share(seeds, (seed) => has(seed, ({ kind }) => kind === 'cells_exposed')),
    rose: risen.length / runs,
    wonBattle: among((seed) => has(seed, (entry) => entry.kind === 'rising' && entry.won)),
    tookCapital: among((seed) => has(seed, ({ kind }) => kind === 'restored')),
    beatCareer: among((seed) => score(seed) > careerScore(seed)),
    score: mean(risen, score),
    careerScore: mean(risen, careerScore),
    planScore: mean(seeds, score),
    planCareerScore: mean(seeds, careerScore),
  };
}
