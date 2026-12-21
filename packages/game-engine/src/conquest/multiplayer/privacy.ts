import type { ConquestPresidency } from '../types.js';
import { presidencySummary } from './presidency.js';
import type { ConquestMatch, ConquestPresidencySummary, ConquestSeat } from './types.js';

/**
 * Your own national government without its RNG: the classic seed (and the run id derived from it)
 * would let a client precompute every upcoming classic card and swing.
 */
function withoutSeed(presidency: ConquestPresidency): ConquestPresidency {
  return { ...presidency, game: { ...presidency.game, seed: 0, id: '' } };
}

function seatFor(seat: ConquestSeat, you: string): ConquestSeat {
  if (seat.id === you) return seat.presidency ? { ...seat, presidency: withoutSeed(seat.presidency) } : seat;
  return { ...seat, event: null, presidency: null };
}

/**
 * The match as one seat may see it: no RNG seeds, no other seat's event card and no other seat's
 * national government (only `presidencySummaries`).
 */
export function redactMatchFor(match: ConquestMatch, you: string): ConquestMatch {
  return { ...match, seed: 0, seats: match.seats.map((seat) => seatFor(seat, you)) };
}

/** Public approval and inflation of every sitting president, by seat. */
export function presidencySummaries(match: ConquestMatch): Record<string, ConquestPresidencySummary> {
  return Object.fromEntries(
    match.seats.flatMap((seat) => (seat.presidency ? [[seat.id, presidencySummary(seat.presidency)]] : [])),
  );
}
