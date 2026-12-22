import { AI_PARTIES } from '../constants.js';
import type { ConquestPolitics } from '../politics/types.js';
import { isSeatActive, presidentSeat } from './seats.js';
import type { ConquestMatch, ConquestMatchPolitics, ConquestSeat, ConquestSeatPolitics } from './types.js';

/** On the next presidential ballot: a candidate, or the president defending the seat. */
export function runsForPresidency(seat: ConquestSeat): boolean {
  const { status, candidacy, office } = seat.career;
  const stands = isSeatActive(seat) && !seat.ai && status === 'active';
  return stands && (candidacy === 'presidente' || office === 'presidente');
}

/**
 * Who each party puts on the ballot: the player who runs for it, or its own figure. A party founded
 * by a player has nobody else.
 */
function ballotNames(match: ConquestMatch): ConquestPolitics['candidates'] {
  const { candidates } = match.politics!;
  return Object.fromEntries(
    AI_PARTIES.map((party) => {
      const seat = match.seats.find(({ career }) => career.party === party);
      if (seat && runsForPresidency(seat)) return [party, seat.career.name];
      return [party, seat?.founded ? '' : candidates[party]];
    }),
  ) as ConquestPolitics['candidates'];
}

/** National politics as one seat lives them, or undefined in matches from before they came online. */
export function viewPolitics(
  match: ConquestMatch,
  seat: Pick<ConquestSeat, 'id' | 'politics'>,
): ConquestPolitics | undefined {
  if (!match.politics || !seat.politics) return undefined;
  const president = presidentSeat(match);
  const { party, name } = president?.career ?? {};
  const rival = president?.id !== seat.id && party && name ? { party, name } : null;
  return {
    ...match.politics,
    ...seat.politics,
    government: president ? rival : match.politics.government,
    candidates: ballotNames(match),
  };
}

/** The part of national politics that a match keeps once for everyone. */
export function sharedPolitics({
  government,
  candidates,
  wear,
  inherited,
}: ConquestPolitics): ConquestMatchPolitics {
  return { government, candidates, wear, inherited };
}

/** The seat's own part of a view's politics; the rest belongs to the match. */
export function personalPolitics(politics: ConquestPolitics): ConquestSeatPolitics {
  const {
    government: _g,
    candidates: _c,
    wear: _w,
    inherited: _i,
    season: _s,
    backing: _b,
    ...own
  } = politics;
  return own;
}
