import { CAPITAL, COSTS } from './constants.js';
import { playGame } from './pathSimulation.js';
import type { SimulatedStart } from './pathSimulation.js';
import { conquestActionError } from './rules.js';
import { nextAction, seedRange } from './simulation.js';
import type { ActionPlanner } from './simulation.js';
import type { ConquestAction, ConquestState } from './types.js';
import { cellsReady, risingChance } from './uprising.js';

/** Odds a careful plotter wants before coming out. */
const GOOD_ODDS = 0.5;
/** Troops over the garrison the resistance wants before it attacks. */
const SAFE_MARGIN = 6;
/** Turns of peace the plotter needs ahead for the war to pay off. */
const LAST_PLOTTING_TURN = 28;

/** Funds that pay for every cell in two turns and for the first militias. */
const WAR_CHEST = 80;

/** Marches between a province and the capital. */
function distancesToCapital({ provinces }: ConquestState): Record<string, number> {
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

export interface UprisingBalance {
  /** Share of games where the police found the cells at least once. */
  exposed: number;
  /** Share of games that came out to the streets, and that lost that first battle. */
  rose: number;
  crushed: number;
  /** Share of games that took the capital. */
  won: number;
  /** Mean final points, against the same seeds playing the plain career. */
  score: number;
  careerScore: number;
  /** Share of seeds where plotting scored more than the career. */
  profits: number;
}

export function uprisingBalance(runs: number, start?: SimulatedStart, firstSeed = 1): UprisingBalance {
  const games = seedRange(runs, firstSeed).map((seed) => ({
    plot: playGame(seed, plotUprising, start),
    career: playGame(seed, nextAction, start),
  }));
  const mean = (value: (game: (typeof games)[number]) => number) =>
    games.reduce((sum, game) => sum + value(game), 0) / runs;
  const logged = (test: (entry: ConquestState['log'][number]) => boolean) =>
    mean(({ plot }) => Number(plot.log.some(test)));
  return {
    exposed: logged(({ kind }) => kind === 'cells_exposed'),
    rose: logged(({ kind }) => kind === 'rising'),
    crushed: logged((entry) => entry.kind === 'rising' && !entry.won),
    won: logged(({ kind }) => kind === 'restored'),
    score: mean(({ plot }) => plot.score),
    careerScore: mean(({ career }) => career.score),
    profits: mean(({ plot, career }) => Number(plot.score > career.score)),
  };
}
