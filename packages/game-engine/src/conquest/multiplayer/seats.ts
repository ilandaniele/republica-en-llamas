import { CONQUEST_DEFAULTS } from '../constants.js';
import { nationalEconomy } from '../economy.js';
import { withCareerDefaults } from '../paths.js';
import { CONQUEST_SCENARIOS } from '../scenarios.js';
import type { AiPartyId } from '../constants.js';
import type { ConquestLogEntry, ConquestProvince, ConquestState, PlayerParty } from '../types.js';
import { MATCH_ACTIONS_PER_ROUND, MATCH_LOG_LIMIT } from './constants.js';
import type { ConquestMatch, ConquestMatchLogEntry, ConquestSeat } from './types.js';

export function findSeat(match: ConquestMatch, seatId: string): ConquestSeat | undefined {
  return match.seats.find((seat) => seat.id === seatId);
}

/** Left with nobody playing on: only rooms from before the AI took over abandoned seats. */
export function isSeatGone(seat: ConquestSeat): boolean {
  return seat.left && !seat.ai && !seat.bot;
}

/** Still in the race, played by a person or the AI: either free or fighting on in the resistance. */
export function isSeatActive(seat: ConquestSeat): boolean {
  return !isSeatGone(seat) && (seat.career.status === 'active' || seat.career.status === 'resistance');
}

/** In the race with its player still in the room, even if the AI is covering an absence. */
export function isSeatPlayed(seat: ConquestSeat): boolean {
  return isSeatActive(seat) && !seat.left && !seat.bot;
}

export function takenParties(match: ConquestMatch): AiPartyId[] {
  return match.seats.map((seat) => seat.career.party);
}

/** Names and colours of era parties and lobby-founded parties, keyed by the slot each one replaced. */
export function customParties(match: ConquestMatch): Partial<Record<AiPartyId, PlayerParty>> {
  const era = match.scenarioId ? CONQUEST_SCENARIOS[match.scenarioId].customParties : undefined;
  return {
    ...era,
    ...Object.fromEntries(
      match.seats.flatMap((seat) => (seat.founded ? [[seat.career.party, seat.founded]] : [])),
    ),
  };
}

/** Recent battles in the solo log shape, so the solo war overlay can draw them. */
function battleLog(match: ConquestMatch): ConquestLogEntry[] {
  return match.log.flatMap((entry) =>
    entry.kind === 'battle'
      ? [
          {
            turn: entry.turn,
            kind: 'battle' as const,
            from: entry.from,
            to: entry.to,
            attacker: entry.attacker.force,
            won: entry.won,
          },
        ]
      : [],
  );
}

/**
 * The single-player state as one seat sees it, so the solo rules, actions and map work unchanged.
 * Other seats' parties are just more rival parties on the shared provinces.
 */
export function seatView(
  match: ConquestMatch,
  seatId: string,
  actionPoints: number = MATCH_ACTIONS_PER_ROUND,
): ConquestState {
  const seat = findSeat(match, seatId);
  if (!seat) throw new Error(`Unknown seat: ${seatId}`);
  return {
    version: 1,
    seed: match.seed,
    rngStep: match.rngStep,
    turn: match.turn,
    turnLimit: match.turnLimit,
    electionEvery: match.electionEvery,
    warMode: !!match.war,
    actionPoints: Math.min(actionPoints, CONQUEST_DEFAULTS.actionPoints),
    score: seat.score,
    provinces: match.provinces,
    player: withCareerDefaults(seat.career),
    playerParty: null,
    customParties: customParties(match),
    ...(match.scenarioId && { scenarioId: match.scenarioId }),
    pendingEvent: null,
    ...(seat.presidency && { presidency: seat.presidency }),
    ...(match.economy && { economy: match.economy }),
    ...(match.crisisTurns && { crisisTurns: match.crisisTurns }),
    log: battleLog(match),
    isOver: match.isOver,
  };
}

/** Writes a seat view back: shared provinces and RNG step, plus that seat's career, score and presidency. */
export function absorbView(match: ConquestMatch, seatId: string, view: ConquestState): ConquestMatch {
  return {
    ...absorbWorld(match, view),
    seats: match.seats.map((seat) =>
      seat.id === seatId
        ? {
            ...seat,
            career: { ...view.player, party: seat.career.party },
            score: view.score,
            presidency: view.presidency ?? null,
          }
        : seat,
    ),
  };
}

/** Shared state only. Prices a president's government moved become everyone's prices. */
export function absorbWorld(
  match: ConquestMatch,
  view: Pick<ConquestState, 'provinces' | 'rngStep' | 'economy' | 'presidency'>,
): ConquestMatch {
  const economy = nationalEconomy(view);
  return { ...match, provinces: view.provinces, rngStep: view.rngStep, ...(economy && { economy }) };
}

export function updateSeat(
  match: ConquestMatch,
  seatId: string,
  update: (seat: ConquestSeat) => Partial<ConquestSeat>,
): ConquestMatch {
  return {
    ...match,
    seats: match.seats.map((seat) => (seat.id === seatId ? { ...seat, ...update(seat) } : seat)),
  };
}

export function updateProvince(
  match: ConquestMatch,
  id: string,
  update: (province: ConquestProvince) => Partial<ConquestProvince>,
): ConquestMatch {
  const province = match.provinces[id]!;
  return { ...match, provinces: { ...match.provinces, [id]: { ...province, ...update(province) } } };
}

export function appendLog(match: ConquestMatch, ...entries: ConquestMatchLogEntry[]): ConquestMatch {
  if (!entries.length) return match;
  return { ...match, log: [...match.log, ...entries].slice(-MATCH_LOG_LIMIT) };
}

/** Seats by score, best first; ties keep seat order. */
export function matchStandings(match: ConquestMatch): ConquestSeat[] {
  return [...match.seats].sort((a, b) => b.score - a.score);
}
