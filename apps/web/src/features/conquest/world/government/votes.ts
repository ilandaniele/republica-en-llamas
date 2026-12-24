import { CHAMBER_SEATS, benchWill, chamberSeats } from '@republica/game-engine';
import type { Chamber, ConquestPartyId, ConquestState, VoteCount } from '@republica/game-engine';

/** From the left end of the chamber to the right one. */
const SEATING: readonly ConquestPartyId[] = [
  'izquierda',
  'pj',
  'provinciales',
  'ucr',
  'player',
  'pro',
  'libertarios',
];

export type SeatVote = 'yes' | 'no' | 'away';
export interface Bench {
  party: ConquestPartyId;
  yes: number;
  no: number;
  away: number;
}
export interface Seat {
  party: ConquestPartyId;
  vote: SeatVote;
}

const bySeating = (a: Bench, b: Bench) => SEATING.indexOf(a.party) - SEATING.indexOf(b.party);

export const votedBenches = ({ blocs }: VoteCount): Bench[] =>
  blocs.filter(({ yes, no, away }) => yes + no + away > 0).sort(bySeating);

/** The chamber with nobody voting: every seat is simply taken. */
export const seatedBenches = (game: ConquestState, chamber: Chamber): Bench[] =>
  Object.entries(chamberSeats(game, chamber))
    .filter(([, seats]) => seats > 0)
    .map(([party, seats]) => ({ party: party as ConquestPartyId, yes: seats, no: 0, away: 0 }))
    .sort(bySeating);

/** Every seat in order: those in favour, those against and the absent, so the middle line tells who won. */
export const seatsInOrder = (benches: readonly Bench[]): Seat[] =>
  (['yes', 'no', 'away'] as const).flatMap((vote) =>
    benches.flatMap((bench) => Array.from({ length: bench[vote] }, () => ({ party: bench.party, vote }))),
  );

export const currentChamber = (game: ConquestState): Chamber => game.world!.chamber ?? 'diputados';

export interface Estimate {
  yes: number;
  total: number;
  odds: 'likely' | 'close' | 'unlikely';
}

const CLOSE_MARGIN = 0.05;

/** Seats a bill would win today, before lobbying and the mood of the day. */
export function estimateVotes(game: ConquestState, motion: Parameters<typeof benchWill>[1]): Estimate {
  const chamber = currentChamber(game);
  const total = CHAMBER_SEATS[chamber];
  const yes = Object.entries(chamberSeats(game, chamber)).reduce(
    (sum, [party, seats]) => sum + seats * benchWill(game, motion, party as ConquestPartyId),
    0,
  );
  const lead = yes / total - 0.5;
  const odds = Math.abs(lead) < CLOSE_MARGIN ? 'close' : lead > 0 ? 'likely' : 'unlikely';
  return { yes: Math.round(yes), total, odds };
}
