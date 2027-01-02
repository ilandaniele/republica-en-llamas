import { AI_PARTIES, CONQUEST_PROVINCE_IDS, COSTS, PLAYER_PARTY_COLORS } from './constants.js';
import type { AiPartyId } from './constants.js';
import { governorOutlook } from './politics/governors.js';
import { conquestActionError, reachableProvinces } from './rules.js';
import { createConquestGame } from './setup.js';
import { nextAction, playBotTurn, seedRange } from './simulation.js';
import type { ActionPlanner } from './simulation.js';
import type { ScenarioId } from '../types.js';
import type { ConquestAction, ConquestState } from './types.js';

const SAFE_SECURITY = 40;
/** Share of the home vote a founder wants before touring the rest of the country. */
const HOME_BASE = 25;

function playOut(seed: number, plan: ActionPlanner, scenarioId?: ScenarioId): ConquestState {
  const home = CONQUEST_PROVINCE_IDS[seed % CONQUEST_PROVINCE_IDS.length]!;
  let state = createConquestGame(seed, { playerName: 'Bot', home, ...(scenarioId && { scenarioId }) });
  while (!state.isOver) state = playBotTurn(state, 'sensible', plan);
  return state;
}

/** Share of the AI presidencies each party wins, in a free career or in a historical era. */
export function presidenciesByParty(
  runs: number,
  firstSeed = 1,
  scenarioId?: ScenarioId,
): Record<AiPartyId, number> {
  const winners = seedRange(runs, firstSeed)
    .flatMap((seed) => playOut(seed, nextAction, scenarioId).log)
    .flatMap((entry) => (entry.kind === 'presidential' ? [entry.party] : []));
  return Object.fromEntries(
    AI_PARTIES.map((party) => [party, winners.filter((winner) => winner === party).length / winners.length]),
  ) as Record<AiPartyId, number>;
}

/** Where a founder's tour pays most: big provinces that still do not know the party. */
function tourStop(state: ConquestState): string {
  const { home, office } = state.player;
  const support = (id: string) => state.provinces[id]!.support.player;
  if (office === 'civilian' && support(home) < HOME_BASE) return home;
  const value = (id: string) => state.provinces[id]!.weight * (1 - support(id) / 50);
  const reach = reachableProvinces(state);
  return reach.reduce((best, id) => (value(id) > value(best) ? id : best), reach[0] ?? home);
}

/** Everything a founder set on the presidency would like to do now, best first. */
function founderActions(state: ConquestState, allies: readonly AiPartyId[]): ConquestAction[] {
  const { player, politics, provinces } = state;
  const { home, candidacy } = player;
  const stop = tourStop(state);
  const nominations = CONQUEST_PROVINCE_IDS.filter((id) => governorOutlook(state, provinces[id]!).winning);
  return [
    { type: 'call_internal' },
    { type: 'run_for_office' },
    ...allies.map((party) => ({ type: 'alliance', party }) as const),
    ...(politics!.line === 'moderate' ? [{ type: 'set_line', line: 'popular' } as const] : []),
    ...(candidacy === 'presidente' ? [{ type: 'buy_ads' } as const] : []),
    { type: 'rally', province: stop },
    ...nominations.map((province) => ({ type: 'nominate_governor', province }) as const),
    ...(candidacy && candidacy !== 'presidente' ? [{ type: 'campaign', province: home } as const] : []),
    { type: 'militate', province: stop },
  ];
}

function planFounder(allies: readonly AiPartyId[]): ActionPlanner {
  return (state) => {
    const { party, security, funds } = state.player;
    if (!party) return { type: 'found_party', name: 'Bot', color: PLAYER_PARTY_COLORS[0] };
    if (security < SAFE_SECURITY && funds >= COSTS.security) return { type: 'hire_security' };
    if (funds < COSTS.security) return { type: 'fundraise' };
    const wanted = founderActions(state, allies);
    return wanted.find((action) => !conquestActionError(state, action)) ?? { type: 'fundraise' };
  };
}

export interface FounderBalance {
  /** Share of presidential bids won. */
  bidsWon: number;
  /** Share of games in which the founder governed at least once. */
  governed: number;
  score: number;
}

/** How far a bot gets that founds its own party and works for the presidency. */
export function founderBalance(
  runs: number,
  allies: readonly AiPartyId[] = [],
  firstSeed = 1,
): FounderBalance {
  const games = seedRange(runs, firstSeed).map((seed) => playOut(seed, planFounder(allies)));
  const bids = games.map(({ log }) =>
    log.flatMap((entry) => (entry.kind === 'election' && entry.office === 'presidente' ? [entry.won] : [])),
  );
  return {
    bidsWon: bids.flat().filter(Boolean).length / Math.max(1, bids.flat().length),
    governed: bids.filter((won) => won.includes(true)).length / runs,
    score: games.reduce((sum, { score }) => sum + score, 0) / runs,
  };
}
