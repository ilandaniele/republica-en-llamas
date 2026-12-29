import type { AiPartyId } from '../constants.js';
import { INTERNAL_CARD_ID, VOTE_CARD_IDS } from '../politics/cards.js';
import { publishedSeason } from '../politics/race.js';
import type { ConquestLogEntry, ConquestPlayer, ConquestPresidency } from '../types.js';
import { presidencySummary } from './presidency.js';
import type {
  ConquestMatch,
  ConquestMatchLogEntry,
  ConquestPresidencySummary,
  ConquestSeat,
} from './types.js';
import { bystanderView } from './view.js';

/**
 * The match without its dice: no seed, and the national mood only as this round's polls show it. Player
 * and server check orders and ballots against this same match.
 */
export function publishedMatch(match: ConquestMatch): ConquestMatch {
  const { politics } = match;
  if (!politics || politics.season) return { ...match, seed: 0 };
  const season = publishedSeason(bystanderView(match));
  return { ...match, seed: 0, politics: { ...politics, season } };
}

/**
 * Your own national government without its RNG: the classic seed (and the run id derived from it)
 * would let a client precompute every upcoming classic card and swing.
 */
function withoutSeed(presidency: ConquestPresidency): ConquestPresidency {
  return { ...presidency, game: { ...presidency.game, seed: 0, id: '' } };
}

/** What a rival shows: party, trade, office, allies and renown, but not money, police file or guard. */
function publicCareer(career: ConquestSeat['career']): ConquestPlayer & { party: AiPartyId } {
  return { ...career, funds: 0, heat: 0, security: 0, supplies: 0 };
}

function seatFor(seat: ConquestSeat, you: string): ConquestSeat {
  if (seat.id === you) return seat.presidency ? { ...seat, presidency: withoutSeed(seat.presidency) } : seat;
  const { life: _life, cells: _cells, politics: _politics, ...shown } = seat;
  return { ...shown, career: publicCareer(seat.career), event: null, presidency: null };
}

/** Lines only their seat reads: what the police found, and how its party and allies are doing. */
const PRIVATE_LINES: readonly ConquestLogEntry['kind'][] = [
  'cells_exposed',
  'botched',
  'pact_broken',
  'internal',
  'section',
];
/** Cards that give away a seat's vote, crimes or party trouble. */
const PRIVATE_CARDS: readonly string[] = [...VOTE_CARD_IDS, INTERNAL_CARD_ID, 'arrest'];

function isPrivate(entry: ConquestMatchLogEntry): boolean {
  if (entry.kind === 'solo') return PRIVATE_LINES.includes(entry.entry.kind);
  return entry.kind === 'skipped' || (entry.kind === 'event' && PRIVATE_CARDS.includes(entry.cardId));
}

/**
 * The match as one seat may see it: no RNG seeds, and of every other seat only what the country knows.
 * Its cards, government, money, cells, trade life, vote and party business stay out, in the log too.
 */
export function redactMatchFor(match: ConquestMatch, you: string): ConquestMatch {
  return {
    ...publishedMatch(match),
    seats: match.seats.map((seat) => seatFor(seat, you)),
    log: match.log.filter((entry) => !isPrivate(entry) || ('seat' in entry && entry.seat === you)),
  };
}

/** Public approval and inflation of every sitting president, by seat. */
export function presidencySummaries(match: ConquestMatch): Record<string, ConquestPresidencySummary> {
  return Object.fromEntries(
    match.seats.flatMap((seat) => (seat.presidency ? [[seat.id, presidencySummary(seat.presidency)]] : [])),
  );
}
