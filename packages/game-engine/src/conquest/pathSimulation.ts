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
import { SIGNATURES, strikeTurns } from './signatures.js';
import { createConquestGame } from './setup.js';
import { nextAction, playBotTurn, seedRange } from './simulation.js';
import type { ActionPlanner } from './simulation.js';
import { withProvince } from './support.js';
import type {
  ConquestAction,
  ConquestOffice,
  ConquestPath,
  ConquestState,
  ConquestTrade,
  EconomyIndicators,
} from './types.js';

/** Heat at which a careful criminal lies low. */
const LIE_LOW_HEAT = 30;
/** Cash a business bot keeps before growing or investing. */
const WORKING_CAPITAL = 15;

/** Rank at which a trade that lives off its own action starts using it. */
const PRACTICE_RANK = { union: 2, other: 3 } as const;

const WORK: ConquestAction = { type: 'work' };

/** Trades with an action of their own: they learn the job, then live off it. A strike is held for a turn. */
function signatureActions(state: ConquestState): ConquestAction[] {
  const { path, home, rank } = state.player;
  const signature: ConquestAction = { type: 'signature', province: home };
  if (path === 'athlete') return [signature, WORK];
  if (path === 'union' && state.life?.strike) return strikeTurns(state) ? [signature] : [];
  return [...(rank < PRACTICE_RANK[path === 'union' ? 'union' : 'other'] ? [WORK] : []), signature, WORK];
}

/** Officers rise to a command, clear the streets they answer for and serve at home the rest of the time. */
function officerActions(state: ConquestState): ConquestAction[] {
  return [
    ...(state.player.rank < PATH_COMMAND_RANK ? [WORK] : []),
    ...Object.values(state.provinces)
      .filter((p) => crowdUnits(state, p.id).includes('police') && unrestLevel(p) !== 'calm')
      .map((p) => ({ type: 'handle_protest', province: p.id, method: 'repress' }) as const),
    { type: 'public_duty', province: state.player.home },
  ];
}

/** The action each trade would take now, best first; the career takes over when none applies. */
function tradeActions(state: ConquestState): ConquestAction[] {
  const { path, home, heat, funds, rank, party } = state.player;
  if (SIGNATURES[path]) return signatureActions(state);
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
      return officerActions(state);
    default:
      return [];
  }
}

/** Turns a bot that changes trade spends in the first one. */
const FIRST_CHAPTER = 10;

/**
 * First action of the turn for the trade, the second for the political career. With a `second` trade
 * it changes to it after its first chapter, as soon as the rules and its money allow.
 */
function planPath(path: ConquestPath, second?: ConquestTrade) {
  return (state: ConquestState): ConquestAction => {
    if (path !== 'none' && state.player.path === 'none') return { type: 'choose_path', path };
    if (state.actionPoints < CONQUEST_DEFAULTS.actionPoints) return nextAction(state);
    const change = second && state.turn > FIRST_CHAPTER && { type: 'choose_path' as const, path: second };
    const wanted = [...(change ? [change] : []), ...tradeActions(state)];
    return wanted.find((action) => !conquestActionError(state, action)) ?? nextAction(state);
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
  while (!state.isOver) {
    const next = playBotTurn(state, 'sensible', plan);
    if (next === state) throw new Error(`Seed ${seed} is stuck on turn ${state.turn}`);
    state = next;
  }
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
  /** Share of games that won the presidency at least once. */
  presides: number;
  /** Share of games where war broke out. */
  war: number;
}

export const SIMULATED_PATHS: readonly ConquestPath[] = ['none', ...CONQUEST_TRADES];

const wonOffice = (game: ConquestState, office: ConquestOffice) =>
  game.log.some(
    (entry) =>
      entry.kind === 'election' &&
      entry.won &&
      OFFICE_LADDER.indexOf(entry.office) >= OFFICE_LADDER.indexOf(office),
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
    reachesPower: mean((game) => (wonOffice(game, 'gobernador') ? 1 : 0)),
    presides: mean((game) => (wonOffice(game, 'presidente') ? 1 : 0)),
    war: mean((game) => (sawWar(game) ? 1 : 0)),
  };
}

export function runPathSimulation(runs: number, firstSeed = 1): PathBalanceRow[] {
  return SIMULATED_PATHS.map((path) => pathBalance(path, runs, firstSeed));
}

export interface LifeBalanceRow {
  trades: readonly [ConquestTrade, ConquestTrade];
  score: number;
  renown: number;
}

/** Lives that change trade once: related trades, a fading athlete and a way out of crime. */
export const SIMULATED_LIVES: readonly LifeBalanceRow['trades'][] = [
  ['athlete', 'influencer'],
  ['teacher', 'union'],
  ['criminal', 'business'],
  ['doctor', 'journalist'],
];

export function lifeBalance(trades: LifeBalanceRow['trades'], runs: number, firstSeed = 1): LifeBalanceRow {
  const games = seedRange(runs, firstSeed).map((seed) => playGame(seed, planPath(...trades)));
  const mean = (value: (game: ConquestState) => number) =>
    games.reduce((sum, game) => sum + value(game), 0) / games.length;
  return { trades, score: mean(({ score }) => score), renown: mean(({ player }) => player.renown) };
}

/** Mean score of a trade played from a given start, such as one of the hard eras. */
export function eraScore(path: ConquestPath, start: SimulatedStart, runs: number, firstSeed = 1): number {
  return seedRange(runs, firstSeed).reduce((sum, seed) => sum + playPath(seed, path, start).score, 0) / runs;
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
