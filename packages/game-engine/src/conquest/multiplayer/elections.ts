import { contest } from '../elections.js';
import type { ElectionOutcome } from '../elections.js';
import { governorOutlook } from '../politics/governors.js';
import { supportLeader } from '../support.js';
import type { ConquestOffice, ConquestPartyId, ConquestProvince } from '../types.js';
import { ballotView, settleMatchPolitics } from './politics.js';
import { appendLog, isSeatActive } from './seats.js';
import type { ConquestMatch, ConquestSeat } from './types.js';
import { seatView } from './view.js';

export interface Ballot {
  seat: ConquestSeat;
  office: ConquestOffice;
  kind: 'election' | 'reelection';
  outcome: ElectionOutcome;
}

const SINGLE_HOLDER: Partial<Record<ConquestOffice, 'national' | 'home'>> = {
  presidente: 'national',
  gobernador: 'home',
  intendente: 'home',
};

function seatKey(ballot: Ballot): string | null {
  const scope = SINGLE_HOLDER[ballot.office];
  if (!scope) return null;
  return scope === 'national' ? ballot.office : `${ballot.office}:${ballot.seat.career.home}`;
}

function castBallots(match: ConquestMatch): [Ballot[], ConquestMatch] {
  const ballots: Ballot[] = [];
  let next = match;
  for (const seat of match.seats) {
    const { candidacy, office } = seat.career;
    if (seat.career.status !== 'active' || seat.ai || (!candidacy && office === 'civilian')) continue;
    const contested = candidacy ?? office;
    const [outcome, view] = contest(ballotView(next, seat.id), contested);
    next = { ...next, rngStep: view.rngStep };
    ballots.push({ seat, office: contested, kind: candidacy ? 'election' : 'reelection', outcome });
  }
  return [ballots, next];
}

/** A presidency, governorship or mayoralty holds one person: the best share among winning players keeps it. */
function settleSharedSeats(ballots: Ballot[]): Ballot[] {
  const best = new Map<string, Ballot>();
  for (const ballot of ballots) {
    const key = seatKey(ballot);
    const current = key ? best.get(key) : undefined;
    if (key && ballot.outcome.won && (!current || ballot.outcome.share > current.outcome.share))
      best.set(key, ballot);
  }
  return ballots.map((ballot) => {
    const winner = best.get(seatKey(ballot) ?? '');
    if (!winner || winner === ballot || !ballot.outcome.won) return ballot;
    const rival = Math.max(ballot.outcome.rival, winner.outcome.share);
    return { ...ballot, outcome: { ...ballot.outcome, won: false, rival } };
  });
}

/** The party whose named candidate wins a province with most votes, if any player's does. */
function electedNominee(match: ConquestMatch, province: ConquestProvince): ConquestPartyId | undefined {
  const races = match.seats
    .filter((seat) => isSeatActive(seat) && seat.politics?.nominees[province.id])
    .map((seat) => ({ party: seat.career.party, ...governorOutlook(seatView(match, seat.id), province) }))
    .filter(({ winning }) => winning);
  return races.sort((a, b) => b.share - a.share)[0]?.party;
}

function updateGovernors(match: ConquestMatch): ConquestMatch {
  const provinces = Object.fromEntries(
    Object.entries(match.provinces).map(([id, p]) => {
      const holder = match.seats.find(
        ({ career }) => career.status === 'active' && career.office === 'gobernador' && career.home === id,
      );
      const governor = holder?.career.party ?? electedNominee(match, p) ?? supportLeader(p.support);
      return [id, { ...p, governor }];
    }),
  );
  return { ...match, provinces };
}

/**
 * Election day for every player: candidacies and re-elections, then clashes for single-holder seats.
 * Seats run by the AI or up in arms never stand: an office they kept falls vacant. Then the presidency goes to an
 * established party if no player won it, and each seat's campaign closes.
 */
export function holdMatchElections(match: ConquestMatch): ConquestMatch {
  const [cast, next] = castBallots(match);
  const ballots = settleSharedSeats(cast);
  const seats = next.seats.map((seat) => {
    const ballot = ballots.find((entry) => entry.seat.id === seat.id);
    if (seat.ai || seat.career.status === 'resistance')
      return { ...seat, career: { ...seat.career, office: 'civilian' as const, candidacy: null } };
    if (!ballot) return seat;
    const office = ballot.outcome.won ? ballot.office : 'civilian';
    return { ...seat, career: { ...seat.career, office, candidacy: null } };
  });
  const entries = ballots.map(({ seat, office, kind, outcome }) => ({
    turn: match.turn,
    kind,
    seat: seat.id,
    office,
    ...outcome,
  }));
  return settleMatchPolitics(match, updateGovernors(appendLog({ ...next, seats }, ...entries)), ballots);
}
