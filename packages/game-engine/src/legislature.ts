import type { ChamberId, CongressState, LawInitiative, LawMajority } from './types.js';
import { clamp } from './utils.js';

export type BlocId = 'hardOpposition' | 'softOpposition' | 'independent' | 'government';
export type ChamberBlocs = Record<BlocId, number>;
type SeatShares = Pick<CongressState, 'governmentSeats' | 'oppositionSeats' | 'independentSeats'>;

export const BLOC_IDS: readonly BlocId[] = ['hardOpposition', 'softOpposition', 'independent', 'government'];

export const CHAMBERS: Record<ChamberId, { seats: number; quorum: number }> = {
  diputados: { seats: 257, quorum: 129 },
  senado: { seats: 72, quorum: 37 },
};

const SOFT_OPPOSITION_SHARE = 0.4;
const ABSENCE_JITTER = 0.08;
const WALKOUT_ABSENCE = 0.9;

export interface VoteClimate {
  initiative: LawInitiative;
  popularity: number;
  distress: number;
  controversial: boolean;
  unpopular: boolean;
  supportBonus: number;
}

interface BlocStance {
  absence: number;
  yes: number;
  abstain: number;
}

export interface BlocTally {
  bloc: BlocId;
  seats: number;
  absent: number;
  yes: number;
  no: number;
  abstain: number;
}

export interface ChamberTally {
  chamber: ChamberId;
  majority: LawMajority;
  seats: number;
  quorum: number;
  present: number;
  absent: number;
  yes: number;
  no: number;
  abstain: number;
  required: number;
  quorumReached: boolean;
  passed: boolean;
  walkout: BlocId | null;
  blocs: BlocTally[];
}

export function chamberBlocs(shares: SeatShares, chamber: ChamberId): ChamberBlocs {
  const { seats } = CHAMBERS[chamber];
  const government = Math.max(0, shares.governmentSeats);
  const opposition = Math.max(0, shares.oppositionSeats);
  const total = Math.max(1, government + opposition + Math.max(0, shares.independentSeats));
  const governmentSeats = Math.round((seats * government) / total);
  const oppositionSeats = Math.min(seats - governmentSeats, Math.round((seats * opposition) / total));
  const softOpposition = Math.round(oppositionSeats * SOFT_OPPOSITION_SHARE);
  return {
    hardOpposition: oppositionSeats - softOpposition,
    softOpposition,
    independent: seats - governmentSeats - oppositionSeats,
    government: governmentSeats,
  };
}

function executiveStance(bloc: BlocId, c: VoteClimate): BlocStance {
  const weakness = clamp((40 - c.popularity) / 40, 0, 1);
  const doubt = (c.controversial ? 0.08 : 0) + (c.unpopular ? 0.05 : 0);
  switch (bloc) {
    case 'government': {
      const loyalty = clamp(0.97 - 0.3 * weakness - doubt, 0.5, 1);
      return { absence: 0.03 + 0.25 * c.distress, yes: loyalty, abstain: (1 - loyalty) * 0.6 };
    }
    case 'independent':
      return {
        absence: 0.12 + 0.1 * c.distress,
        yes: clamp(0.3 + (c.popularity > 60 ? 0.2 : 0) + c.supportBonus - doubt, 0, 1),
        abstain: 0.15,
      };
    case 'softOpposition':
      return {
        absence: 0.08 + 0.15 * c.distress,
        yes: clamp((c.popularity - 45) / 100 + c.supportBonus / 2 - doubt, 0, 0.5),
        abstain: 0.25,
      };
    case 'hardOpposition':
      return { absence: 0.04, yes: 0.02, abstain: 0.05 };
  }
}

function oppositionStance(bloc: BlocId, c: VoteClimate): BlocStance {
  switch (bloc) {
    case 'government':
      return {
        absence: 0.03 + 0.25 * c.distress,
        yes: clamp((40 - c.popularity) / 100, 0, 0.3),
        abstain: 0.1,
      };
    case 'independent':
      return { absence: 0.12, yes: clamp(0.5 + (50 - c.popularity) / 100, 0.2, 0.9), abstain: 0.15 };
    case 'softOpposition':
      return { absence: 0.08, yes: 0.85, abstain: 0.1 };
    case 'hardOpposition':
      return { absence: 0.05, yes: 0.97, abstain: 0.02 };
  }
}

function blockingBloc(initiative: LawInitiative): BlocId {
  return initiative === 'executive' ? 'hardOpposition' : 'government';
}

function castBloc(bloc: BlocId, seats: number, stance: BlocStance, absenceRate: number): BlocTally {
  const absent = Math.round(seats * clamp(absenceRate, 0, 0.95));
  const present = seats - absent;
  const yes = Math.round(present * clamp(stance.yes, 0, 1));
  const abstain = Math.min(present - yes, Math.round(present * stance.abstain));
  return { bloc, seats, absent, yes, no: present - yes - abstain, abstain };
}

export function requiredVotes(majority: LawMajority, chamber: ChamberId, present: number): number {
  if (majority === 'absolute') return Math.floor(CHAMBERS[chamber].seats / 2) + 1;
  if (majority === 'twoThirds') return Math.ceil((present * 2) / 3);
  return Math.floor(present / 2) + 1;
}

export function summarizeChamber(
  chamber: ChamberId,
  majority: LawMajority,
  blocs: BlocTally[],
  walkout: BlocId | null = null,
): ChamberTally {
  const sum = (key: 'absent' | 'yes' | 'no' | 'abstain') => blocs.reduce((total, b) => total + b[key], 0);
  const { seats, quorum } = CHAMBERS[chamber];
  const absent = sum('absent');
  const present = seats - absent;
  const yes = sum('yes');
  const required = requiredVotes(majority, chamber, present);
  const quorumReached = present >= quorum;
  return {
    chamber,
    majority,
    seats,
    quorum,
    present,
    absent,
    yes,
    no: sum('no'),
    abstain: sum('abstain'),
    required,
    quorumReached,
    passed: quorumReached && yes >= required,
    walkout,
    blocs,
  };
}

export function voteChamber(
  shares: SeatShares,
  chamber: ChamberId,
  majority: LawMajority,
  climate: VoteClimate,
  rng: () => number,
): ChamberTally {
  const seats = chamberBlocs(shares, chamber);
  const stanceOf = climate.initiative === 'executive' ? executiveStance : oppositionStance;
  const blocker = blockingBloc(climate.initiative);
  const cast = BLOC_IDS.map((bloc) => {
    const stance = stanceOf(bloc, climate);
    return castBloc(bloc, seats[bloc], stance, stance.absence + (rng() - 0.5) * ABSENCE_JITTER);
  });
  const othersPresent = cast.filter((b) => b.bloc !== blocker).reduce((n, b) => n + b.seats - b.absent, 0);
  if (othersPresent >= CHAMBERS[chamber].quorum) return summarizeChamber(chamber, majority, cast);
  const walkedOut = cast.map((b) =>
    b.bloc === blocker ? castBloc(b.bloc, b.seats, stanceOf(b.bloc, climate), WALKOUT_ABSENCE) : b,
  );
  return summarizeChamber(chamber, majority, walkedOut, blocker);
}

const PERSUADABLE: readonly BlocId[] = ['independent', 'softOpposition', 'government', 'hardOpposition'];

function persuadeBloc(bloc: BlocTally, votes: number): [BlocTally, number] {
  const next = { ...bloc };
  let left = votes;
  for (const source of ['no', 'abstain', 'absent'] as const) {
    const moved = Math.min(left, next[source]);
    next[source] -= moved;
    next.yes += moved;
    left -= moved;
  }
  return [next, left];
}

function defectBloc(bloc: BlocTally, votes: number): [BlocTally, number] {
  const moved = Math.min(votes, bloc.yes);
  return [{ ...bloc, yes: bloc.yes - moved, no: bloc.no + moved }, votes - moved];
}

export function shiftVotes(tally: ChamberTally, delta: number): ChamberTally {
  if (delta === 0) return tally;
  const shift = delta > 0 ? persuadeBloc : defectBloc;
  let left = Math.abs(delta);
  const blocs = [...tally.blocs];
  for (const id of PERSUADABLE) {
    const index = blocs.findIndex((b) => b.bloc === id);
    if (index < 0 || left === 0) continue;
    const [next, remaining] = shift(blocs[index]!, left);
    blocs[index] = next;
    left = remaining;
  }
  return summarizeChamber(tally.chamber, tally.majority, blocs, tally.walkout);
}

export function scaleVotes(votes: number, chamber: ChamberId): number {
  return Math.round((votes * CHAMBERS[chamber].seats) / CHAMBERS.diputados.seats);
}
