import { createRng } from '../../utils.js';
import { AI_PARTIES, CAPITAL, CONQUEST_PROVINCE_IDS, CONQUEST_TRADES } from '../constants.js';
import type { ScenarioId } from '../../types.js';
import type { ConquestForce, ConquestStatus } from '../types.js';
import { planEventChoiceAi, planSeatAi, planVoteAi } from './ai.js';
import { MATCH_TURN_LIMITS } from './constants.js';
import type { ConquestAiPolicy } from './ai.js';
import { resolveConquestRound } from './round.js';
import { isSeatActive } from './seats.js';
import { createConquestMatch } from './setup.js';
import type { ConquestEventChoices, ConquestMatch, ConquestPlans, ConquestVotes } from './types.js';

export type BotPolicy = Exclude<ConquestAiPolicy, 'caretaker'>;

export const BOT_POLICIES: readonly BotPolicy[] = [
  'aggressive',
  'builder',
  'politician',
  'plotter',
  'passive',
];

export interface SimulatedSeat {
  policy: BotPolicy;
  index: number;
  score: number;
  status: ConquestStatus;
  won: boolean;
}

/** How a seat's civil war went: the province it rose in, and then the capital. */
export interface SimulatedRising {
  heldProvince: boolean;
  tookCapital: boolean;
}

export interface SimulatedMatch {
  seats: SimulatedSeat[];
  rounds: number;
  finished: boolean;
  noWinner: boolean;
  capital: ConquestForce;
  hostileProvinces: number;
  /** Rounds played when war started: 0 in rooms that start at war, null if peace held. */
  warRound: number | null;
  risings: SimulatedRising[];
}

export interface SimulationOptions {
  turnLimit?: number;
  warMode?: boolean;
  events?: boolean;
  /** Opens the match in this era; one that draws over a party slot needs fewer seats. */
  scenarioId?: ScenarioId;
  /** Styles in play; all of them by default. */
  styles?: readonly BotPolicy[];
}

export function shuffled<T>(rng: () => number, values: readonly T[]): T[] {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function botPlans(match: ConquestMatch, policies: readonly BotPolicy[]): ConquestPlans {
  return Object.fromEntries(
    match.seats.map((seat, index) => [
      seat.id,
      isSeatActive(seat) ? planSeatAi(match, seat.id, policies[index]!) : [],
    ]),
  );
}

function botChoices(match: ConquestMatch): ConquestEventChoices {
  return Object.fromEntries(
    match.seats.flatMap((seat) => (seat.event ? [[seat.id, planEventChoiceAi(match, seat.id)]] : [])),
  );
}

function botVotes(match: ConquestMatch, policies: readonly BotPolicy[]): ConquestVotes {
  return Object.fromEntries(
    match.seats.flatMap((seat, index) => {
      const vote = policies[index] !== 'passive' && isSeatActive(seat) ? planVoteAi(match, seat.id) : null;
      return vote ? [[seat.id, vote]] : [];
    }),
  );
}

/** Adds the civil wars declared, crushed or won in the round just played. */
function trackRisings(risings: Map<string, SimulatedRising>, match: ConquestMatch, round: number): void {
  for (const entry of match.log) {
    if (entry.turn < round || !('seat' in entry) || !entry.seat) continue;
    const { seat } = entry;
    const crushed = entry.kind === 'solo' && entry.entry.kind === 'rising' && !entry.entry.won;
    if (crushed) risings.set(seat, { heldProvince: false, tookCapital: false });
    if (entry.kind === 'civil_war') risings.set(seat, { heldProvince: true, tookCapital: false });
    if (entry.kind === 'restored' && risings.has(seat))
      risings.set(seat, { heldProvince: true, tookCapital: true });
  }
}

/** One seeded online match where every seat is a bot with the given policy, seat by seat. */
export function simulateOnlineMatch(
  seed: number,
  policies: readonly BotPolicy[],
  options: SimulationOptions = {},
): SimulatedMatch {
  const rng = createRng(seed ^ 0x5eed);
  const homes = shuffled(rng, CONQUEST_PROVINCE_IDS);
  const parties = shuffled(rng, AI_PARTIES);
  const trades = shuffled(rng, CONQUEST_TRADES);
  let match = createConquestMatch(seed, {
    seats: policies.map((_, index) => ({
      id: `s${index + 1}`,
      name: `Bot ${index + 1}`,
      home: homes[index]!,
      party: parties[index]!,
      trade: trades[index]!,
    })),
    turnLimit: options.turnLimit ?? MATCH_TURN_LIMITS.default,
    warMode: options.warMode ?? true,
    events: options.events ?? true,
    ...(options.scenarioId && { scenarioId: options.scenarioId }),
  });
  let rounds = 0;
  let warRound = match.war ? 0 : null;
  const risings = new Map<string, SimulatedRising>();
  while (!match.isOver && rounds <= match.turnLimit) {
    const { turn } = match;
    const votes = botVotes(match, policies);
    match = resolveConquestRound(match, botPlans(match, policies), botChoices(match), {}, votes);
    trackRisings(risings, match, turn);
    rounds++;
    if (match.war) warRound ??= rounds;
  }
  const provinces = Object.values(match.provinces);
  return {
    seats: match.seats.map((seat, index) => ({
      policy: policies[index]!,
      index,
      score: seat.score,
      status: seat.career.status,
      won: match.winners.includes(seat.id),
    })),
    rounds,
    finished: match.isOver,
    noWinner: match.winners.length === 0,
    capital: match.provinces[CAPITAL]!.force,
    hostileProvinces: provinces.filter((p) => p.force === 'rebels' || p.force === 'foreign').length,
    warRound,
    risings: [...risings.values()],
  };
}

/** Seat count 2-6 and a policy per seat, spread evenly over the seeds. */
export function simulationLineup(seed: number, styles: readonly BotPolicy[] = BOT_POLICIES): BotPolicy[] {
  const rng = createRng(seed ^ 0x11e0);
  const count = 2 + (seed % 5);
  const pool = Array.from({ length: Math.ceil(count / styles.length) }, () => styles).flat();
  return shuffled(rng, pool).slice(0, count);
}

export interface SimulationReport {
  matches: number;
  /** Per policy: share of the matches it played that one of its seats won. */
  winRate: Record<BotPolicy, number>;
  averageRounds: number;
  finishedInLimit: number;
  eliminationRate: number;
  noWinnerRate: number;
  hostileCapitalRate: number;
  /** Rebels and foreign forces won: every seat fell, or they hold half the country at the end. */
  hostileWinRate: number;
  /** Matches that were or went to war, and how many rounds in on average. */
  warRate: number;
  averageWarRound: number;
  /** Civil wars declared per match, and the share of them that held a province and took the capital. */
  risingsPerMatch: number;
  risingHeldRate: number;
  risingWonRate: number;
  /** Win share by seat position, scaled so 1 means a fair share. */
  seatAdvantage: number[];
}

const fell = (seat: SimulatedSeat) => seat.status === 'dead' || seat.status === 'eliminated';

function isHostileWin(result: SimulatedMatch): boolean {
  return result.seats.every(fell) || result.hostileProvinces * 2 >= CONQUEST_PROVINCE_IDS.length;
}

const ratio = (part: number, whole: number) => (whole ? part / whole : 0);

export function summarizeSimulations(results: readonly SimulatedMatch[]): SimulationReport {
  const played = Object.fromEntries(BOT_POLICIES.map((p) => [p, 0])) as Record<BotPolicy, number>;
  const won = { ...played };
  const seatWins = Array.from({ length: 6 }, () => 0);
  const seatFair = Array.from({ length: 6 }, () => 0);
  const wars = results.flatMap(({ warRound }) => (warRound === null ? [] : [warRound]));
  const risings = results.flatMap((result) => result.risings);
  let seats = 0;
  let fallen = 0;
  for (const result of results) {
    const policies = new Set(result.seats.map((seat) => seat.policy));
    const winningSeats = result.seats.filter((seat) => seat.won);
    const winners = new Set(winningSeats.map((seat) => seat.policy));
    for (const policy of policies) {
      played[policy]++;
      if (winners.has(policy)) won[policy]++;
    }
    for (const seat of result.seats) {
      seats++;
      if (fell(seat)) fallen++;
      if (seat.won) seatWins[seat.index]! += 1 / winningSeats.length;
      if (!result.noWinner) seatFair[seat.index]! += 1 / result.seats.length;
    }
  }
  return {
    matches: results.length,
    winRate: Object.fromEntries(BOT_POLICIES.map((p) => [p, ratio(won[p], played[p])])) as Record<
      BotPolicy,
      number
    >,
    averageRounds: ratio(
      results.reduce((sum, r) => sum + r.rounds, 0),
      results.length,
    ),
    finishedInLimit: ratio(results.filter((r) => r.finished).length, results.length),
    eliminationRate: ratio(fallen, seats),
    noWinnerRate: ratio(results.filter((r) => r.noWinner).length, results.length),
    hostileCapitalRate: ratio(
      results.filter((r) => r.capital === 'rebels' || r.capital === 'foreign').length,
      results.length,
    ),
    hostileWinRate: ratio(results.filter(isHostileWin).length, results.length),
    warRate: ratio(wars.length, results.length),
    averageWarRound: ratio(
      wars.reduce((sum, round) => sum + round, 0),
      wars.length,
    ),
    risingsPerMatch: ratio(risings.length, results.length),
    risingHeldRate: ratio(risings.filter((rising) => rising.heldProvince).length, risings.length),
    risingWonRate: ratio(risings.filter((rising) => rising.tookCapital).length, risings.length),
    seatAdvantage: seatWins.map((wins, index) => ratio(wins, seatFair[index]!)),
  };
}

export function runOnlineWarSimulation(
  matches: number,
  options: SimulationOptions = {},
  firstSeed = 1,
): SimulationReport {
  const results = Array.from({ length: matches }, (_, offset) => {
    const seed = firstSeed + offset;
    return simulateOnlineMatch(seed, simulationLineup(seed, options.styles), options);
  });
  return summarizeSimulations(results);
}
