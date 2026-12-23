import type { ScenarioId } from '../types.js';
import { CONQUEST_PROVINCE_IDS } from './constants.js';
import { conquestActionError } from './rules.js';
import { createConquestGame } from './setup.js';
import { playBotTurn, seedRange } from './simulation.js';
import { SAVED_MONTHS, livingCost } from './voter.js';
import type { ConquestAction, ConquestState } from './types.js';

export const VOTER_PLANS = ['idle', 'odd_jobs', 'worker', 'neighbour', 'teacher'] as const;
export type VoterPlan = (typeof VOTER_PLANS)[number];

function planVoter(plan: VoterPlan) {
  return (state: ConquestState): ConquestAction => {
    if (plan === 'idle') return { type: 'march' };
    if (plan === 'odd_jobs') return { type: 'fundraise' };
    const trade = plan === 'teacher' ? 'teacher' : 'worker';
    if (state.player.path === 'none') return { type: 'choose_path', path: trade };
    const isSafe = state.player.funds > livingCost(state) * SAVED_MONTHS;
    const wanted: ConquestAction[] = isSafe && plan === 'neighbour' ? [{ type: 'volunteer' }] : [];
    return wanted.find((action) => !conquestActionError(state, action)) ?? { type: 'work' };
  };
}

export function playVoter(seed: number, plan: VoterPlan, scenarioId?: ScenarioId): ConquestState {
  let state = createConquestGame(seed, {
    playerName: 'Bot',
    home: CONQUEST_PROVINCE_IDS[seed % CONQUEST_PROVINCE_IDS.length]!,
    startAs: 'voter',
    ...(scenarioId && { scenarioId }),
  });
  while (!state.isOver) {
    const next = playBotTurn(state, 'sensible', planVoter(plan));
    if (next === state) throw new Error(`Seed ${seed} is stuck on turn ${state.turn}`);
    state = next;
  }
  return state;
}

/** How many voters stay in the country to the end, and how well they live, playing one way. */
export function simulateVoters(runs: number, plan: VoterPlan, scenarioId?: ScenarioId) {
  const games = seedRange(runs, 1).map((seed) => playVoter(seed, plan, scenarioId));
  const mean = (pick: (game: ConquestState) => number) =>
    Math.round(games.reduce((sum, game) => sum + pick(game), 0) / runs);
  return {
    stayed: Math.round((games.filter((game) => game.player.status === 'finished').length * 100) / runs),
    score: mean((game) => game.score),
    turns: mean((game) => game.turn),
    funds: mean((game) => game.player.funds),
  };
}
