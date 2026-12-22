import { contest } from '../elections.js';
import type { ElectionOutcome } from '../elections.js';
import { supportLeader } from '../support.js';
import type { ConquestOffice } from '../types.js';
import { appendLog, isSeatActive, seatView } from './seats.js';
import type { ConquestMatch, ConquestSeat } from './types.js';

interface Ballot {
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
    if (!isSeatActive(seat) || seat.ai || (!candidacy && office === 'civilian')) continue;
    const contested = candidacy ?? office;
    const [outcome, view] = contest(seatView(next, seat.id), contested);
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

function updateGovernors(match: ConquestMatch): ConquestMatch {
  const provinces = Object.fromEntries(
    Object.entries(match.provinces).map(([id, p]) => {
      const holder = match.seats.find(
        (seat) => isSeatActive(seat) && seat.career.office === 'gobernador' && seat.career.home === id,
      );
      return [id, { ...p, governor: holder ? holder.career.party : supportLeader(p.support) }];
    }),
  );
  return { ...match, provinces };
}

/**
 * Election day for every player: candidacies and re-elections, then clashes for single-holder seats.
 * Seats run by the AI never stand: an office they kept falls vacant.
 */
export function holdMatchElections(match: ConquestMatch): ConquestMatch {
  const [cast, next] = castBallots(match);
  const ballots = settleSharedSeats(cast);
  const seats = next.seats.map((seat) => {
    const ballot = ballots.find((entry) => entry.seat.id === seat.id);
    if (seat.ai) return { ...seat, career: { ...seat.career, office: 'civilian' as const, candidacy: null } };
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
  return updateGovernors(appendLog({ ...next, seats }, ...entries));
}
