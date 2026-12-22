import type { ScenarioId } from '../types.js';
import { clamp } from '../utils.js';
import {
  CONQUEST_DEFAULTS,
  CONQUEST_PROVINCE_IDS,
  CONQUEST_TRADES,
  OFFICE_LADDER,
  PATH_COMMAND_RANK,
} from './constants.js';
import { capitalMove } from './capital.js';
import { unrestLevel } from './crisis.js';
import { crowdUnits } from './protests.js';
import { conquestActionError } from './rules.js';
import { createConquestGame } from './setup.js';
import { nextAction, playBotTurn, seedRange } from './simulation.js';
import type { ActionPlanner } from './simulation.js';
import { withProvince } from './support.js';
import type { ConquestAction, ConquestPath, ConquestState, EconomyIndicators } from './types.js';

/** Heat at which a careful criminal lies low. */
const LIE_LOW_HEAT = 30;
/** Cash a business bot keeps before growing or investing. */
const WORKING_CAPITAL = 15;

const WORK: ConquestAction = { type: 'work' };

/** The action each trade would take now, best first; the career takes over when none applies. */
function tradeActions(state: ConquestState): ConquestAction[] {
  const { path, home, heat, funds, rank, party } = state.player;
  switch (path) {
    case 'worker':
      return [WORK];
    case 'criminal':
      return heat < LIE_LOW_HEAT ? [WORK] : [];
    case 'business': {
      const inject = funds + capitalMove(state.player, 'inject').funds >= WORKING_CAPITAL;
      return [
        ...(funds >= WORKING_CAPITAL + 20 ? [WORK] : []),
        ...(inject && rank === 5 ? [{ type: 'move_capital', move: 'inject' } as const] : []),
        ...(funds >= WORKING_CAPITAL + 25 && party ? [{ type: 'invest', province: home } as const] : []),
      ];
    }
    case 'spy':
      return [...(rank < 3 ? [WORK] : []), { type: 'spy_on', province: home }];
    case 'military':
    case 'police':
      return [
        ...(rank < PATH_COMMAND_RANK ? [WORK] : []),
        ...Object.values(state.provinces)
          .filter((p) => crowdUnits(state, p.id).includes('police') && unrestLevel(p) !== 'calm')
          .map((p) => ({ type: 'handle_protest', province: p.id, method: 'repress' }) as const),
        { type: 'public_duty', province: home },
      ];
    default:
      return [];
  }
}

/** First action of the turn for the trade, the second for the political career. */
function planPath(path: ConquestPath) {
  return (state: ConquestState): ConquestAction => {
    if (path !== 'none' && state.player.path === 'none') return { type: 'choose_path', path };
    if (state.actionPoints < CONQUEST_DEFAULTS.actionPoints) return nextAction(state);
    return tradeActions(state).find((action) => !conquestActionError(state, action)) ?? nextAction(state);
  };
}

export interface SimulatedStart {
  scenarioId?: ScenarioId;
  /** Opens the game with this economy instead of the era's. */
  economy?: EconomyIndicators;
  /** Makes every province this much angrier, or calmer when negative, for the whole game. */
  unrest?: number;
}

function shiftBaseUnrest(state: ConquestState, shift: number): ConquestState {
  const move = (value: number) => clamp(value + shift, 0, 100);
  return Object.keys(state.provinces).reduce(
    (next, id) => withProvince(next, id, (p) => ({ unrest: move(p.unrest), baseUnrest: move(p.baseUnrest) })),
    state,
  );
}

function startGame(seed: number, { scenarioId, economy, unrest = 0 }: SimulatedStart = {}): ConquestState {
  const home = CONQUEST_PROVINCE_IDS[seed % CONQUEST_PROVINCE_IDS.length]!;
  const opened = createConquestGame(seed, { playerName: 'Bot', home, ...(scenarioId && { scenarioId }) });
  const game = shiftBaseUnrest(opened, unrest);
  return economy ? { ...game, economy: { ...game.economy!, ...economy } } : game;
}

export function playGame(seed: number, plan: ActionPlanner, start?: SimulatedStart): ConquestState {
  let state = startGame(seed, start);
  while (!state.isOver) state = playBotTurn(state, 'sensible', plan);
  return state;
}

/** A whole game played as one trade: one action a turn for it, the other for politics. */
export const playPath = (seed: number, path: ConquestPath, start?: SimulatedStart): ConquestState =>
  playGame(seed, planPath(path), start);

const GRIND_TURNS = 10;

/** Mean funds one action earns when a player does nothing but work the trade (or fundraise without one). */
export function grindIncome(path: ConquestPath, runs: number, firstSeed = 1): number {
  const plan = (state: ConquestState): ConquestAction => {
    if (path !== 'none' && state.player.path === 'none') return { type: 'choose_path', path };
    return path === 'none' || conquestActionError(state, WORK) ? { type: 'fundraise' } : WORK;
  };
  const earned = seedRange(runs, firstSeed).map((seed) => {
    let state = startGame(seed);
    while (state.turn <= GRIND_TURNS) state = playBotTurn(state, 'sensible', plan);
    return state.player.funds - CONQUEST_DEFAULTS.funds;
  });
  return (
    earned.reduce((sum, funds) => sum + funds, 0) / runs / (GRIND_TURNS * CONQUEST_DEFAULTS.actionPoints)
  );
}

export interface PathBalanceRow {
  path: ConquestPath;
  /** Mean final points, funds and renown. */
  score: number;
  funds: number;
  renown: number;
  /** Funds per action when working is all they do. */
  grind: number;
  /** Share of games that won a governor's seat or the presidency at least once. */
  reachesPower: number;
  /** Share of games where war broke out. */
  war: number;
}

export const SIMULATED_PATHS: readonly ConquestPath[] = ['none', ...CONQUEST_TRADES];

const POWER = OFFICE_LADDER.indexOf('gobernador');
const wonPower = (game: ConquestState) =>
  game.log.some(
    (entry) => entry.kind === 'election' && entry.won && OFFICE_LADDER.indexOf(entry.office) >= POWER,
  );
const outbreakTurn = (game: ConquestState) =>
  game.log.find((entry) => entry.kind === 'war_outbreak')?.turn ?? null;
const sawWar = (game: ConquestState) => outbreakTurn(game) !== null;

export function pathBalance(path: ConquestPath, runs: number, firstSeed = 1): PathBalanceRow {
  const games = seedRange(runs, firstSeed).map((seed) => playPath(seed, path));
  const mean = (value: (game: ConquestState) => number) =>
    games.reduce((sum, game) => sum + value(game), 0) / games.length;
  return {
    path,
    score: mean((game) => game.score),
    funds: mean((game) => game.player.funds),
    renown: mean((game) => game.player.renown),
    grind: grindIncome(path, runs, firstSeed),
    reachesPower: mean((game) => (wonPower(game) ? 1 : 0)),
    war: mean((game) => (sawWar(game) ? 1 : 0)),
  };
}

export function runPathSimulation(runs: number, firstSeed = 1): PathBalanceRow[] {
  return SIMULATED_PATHS.map((path) => pathBalance(path, runs, firstSeed));
}

export const WRECKED_ECONOMY: EconomyIndicators = { inflation: 180, dollar: 95, unemployment: 28 };

export interface WarOutbreaks {
  /** Share of civilian games where war breaks out. */
  rate: number;
  /** Turns of the earliest and the median outbreak, or null when there was none. */
  first: number | null;
  median: number | null;
}

/** How often, and when, war breaks out for a civilian from a given start, a free career by default. */
export function warOutbreaks(runs: number, start?: SimulatedStart, firstSeed = 1): WarOutbreaks {
  const turns = seedRange(runs, firstSeed)
    .map((seed) => outbreakTurn(playPath(seed, 'none', start)))
    .filter((turn) => turn !== null)
    .sort((a, b) => a - b);
  return {
    rate: turns.length / runs,
    first: turns[0] ?? null,
    median: turns[Math.floor(turns.length / 2)] ?? null,
  };
}

export const warRate = (runs: number, start?: SimulatedStart): number => warOutbreaks(runs, start).rate;
