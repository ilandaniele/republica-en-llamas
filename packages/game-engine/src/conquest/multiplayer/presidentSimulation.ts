import { createRng } from '../../utils.js';
import type { ScenarioId } from '../../types.js';
import { AI_PARTIES, CAPITAL, CONQUEST_PROVINCE_IDS, CONQUEST_TRADES } from '../constants.js';
import { planBotTurn } from './bots.js';
import { resolveConquestRound } from './round.js';
import { isSeatActive } from './seats.js';
import { createConquestMatch, scenarioDrawnParties, scenarioPresidentSeat } from './setup.js';
import { shuffled } from './simulation.js';
import type { ConquestMatch, ConquestMatchOptions, ConquestSeatOptions } from './types.js';

const SEATS = 4;

export interface PresidentReport {
  matches: number;
  /** Share of the matches the sitting president won, alone or tied, and alone. */
  winRate: number;
  soleWinRate: number;
  /** Average points of the president and of its best rival. */
  score: number;
  rivalScore: number;
}

/** Every seat plays what a bot in it would. */
function playBotRound(match: ConquestMatch): ConquestMatch {
  const turns = match.seats.filter(isSeatActive).map(({ id }) => [id, planBotTurn(match, id)] as const);
  const submitted = <K extends keyof ReturnType<typeof planBotTurn>>(key: K) =>
    Object.fromEntries(turns.flatMap(([id, turn]) => (turn[key] === undefined ? [] : [[id, turn[key]]])));
  return resolveConquestRound(
    match,
    submitted('plan'),
    submitted('choice'),
    submitted('decision'),
    submitted('vote'),
  );
}

/** One seeded room of four bots where one of them, in a rotating position, opens as the sitting president. */
export function simulatePresidentMatch(
  seed: number,
  scenarioId: ScenarioId,
  room: Pick<ConquestMatchOptions, 'warMode' | 'events'> = { events: true },
): ConquestMatch {
  const rng = createRng(seed ^ 0x5eed);
  const role = scenarioPresidentSeat(scenarioId);
  const drawn = scenarioDrawnParties(scenarioId);
  const free = AI_PARTIES.filter((party) => party !== role.party && !drawn.includes(party));
  const parties = shuffled(rng, free);
  const homes = shuffled(
    rng,
    CONQUEST_PROVINCE_IDS.filter((id) => id !== CAPITAL),
  );
  const trades = shuffled(rng, CONQUEST_TRADES);
  const presidentIndex = seed % SEATS;
  const seats = Array.from({ length: SEATS }, (_, index): ConquestSeatOptions => {
    const common = { id: `s${index + 1}`, name: `Bot ${index + 1}`, trade: trades[index]! };
    if (index === presidentIndex) return { ...common, ...role };
    const rival = index < presidentIndex ? index : index - 1;
    return { ...common, party: parties[rival]!, home: homes[rival]! };
  });
  let match = createConquestMatch(seed, { ...room, seats, scenarioId, president: seats[presidentIndex]!.id });
  while (!match.isOver) match = playBotRound(match);
  return match;
}

export function runPresidentSimulation(
  matches: number,
  scenarioId: ScenarioId,
  room?: Pick<ConquestMatchOptions, 'warMode' | 'events'>,
  firstSeed = 1,
): PresidentReport {
  const results = Array.from({ length: matches }, (_, index) => {
    const { seats, winners } = simulatePresidentMatch(firstSeed + index, scenarioId, room);
    const president = seats.find(({ incumbent }) => incumbent)!;
    const rivals = seats.filter((seat) => seat !== president).map(({ score }) => score);
    const won = winners.includes(president.id);
    return { won, alone: won && winners.length === 1, score: president.score, rival: Math.max(...rivals) };
  });
  const mean = (value: (result: (typeof results)[number]) => number) =>
    results.reduce((sum, result) => sum + value(result), 0) / matches;
  return {
    matches,
    winRate: mean(({ won }) => Number(won)),
    soleWinRate: mean(({ alone }) => Number(alone)),
    score: mean(({ score }) => score),
    rivalScore: mean(({ rival }) => rival),
  };
}
