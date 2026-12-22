import { CONQUEST_SCENARIOS } from '../scenarios.js';
import type { AiPartyId } from '../constants.js';
import type { ConquestProvince, PlayerParty } from '../types.js';
import { MATCH_LOG_LIMIT } from './constants.js';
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

/** The seat that governs the country, or undefined while an established party's president does. */
export function presidentSeat(match: ConquestMatch): ConquestSeat | undefined {
  return match.seats.find(
    (seat) => isSeatActive(seat) && seat.career.status === 'active' && seat.career.office === 'presidente',
  );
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

type Standings = Pick<ConquestMatch, 'seats' | 'provinces'>;

/** Points decide; renown and then the party's support in the seat's own province break a tie. */
function compareSeats({ provinces }: Standings, a: ConquestSeat, b: ConquestSeat): number {
  const homeSupport = ({ career }: ConquestSeat) => provinces[career.home]?.support[career.party] ?? 0;
  return b.score - a.score || b.career.renown - a.career.renown || homeSupport(b) - homeSupport(a);
}

/** Seats by final position, best first; what is still tied keeps seat order. */
export function matchStandings(match: Standings): ConquestSeat[] {
  return [...match.seats].sort((a, b) => compareSeats(match, a, b));
}

/** Whoever leads the standings, shared only by seats level on everything; nobody without points. */
export function matchLeaders(match: Standings): ConquestSeat[] {
  const [best] = matchStandings(match);
  if (!best?.score) return [];
  return match.seats.filter((seat) => compareSeats(match, best, seat) === 0);
}
