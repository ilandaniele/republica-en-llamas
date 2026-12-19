import type { AiPartyId } from '../constants.js';
import type { ConquestActionError } from '../rules.js';
import type { ConquestAction, ConquestOffice, ConquestPlayer, ConquestProvince } from '../types.js';

export const MATCH_ACTION_TYPES = [
  'militate',
  'fundraise',
  'alliance',
  'campaign',
  'run_for_office',
  'hire_security',
] as const;

export type ConquestMatchActionType = (typeof MATCH_ACTION_TYPES)[number];

/** Online matches play the political career only: parties are picked in the lobby and war mode is off. */
export type ConquestMatchAction = Extract<ConquestAction, { type: ConquestMatchActionType }>;

export type ConquestMatchError =
  ConquestActionError | 'not_seated' | 'seat_inactive' | 'too_many_actions' | 'bad_action' | 'party_taken';

export interface ConquestSeat {
  id: string;
  career: ConquestPlayer & { party: AiPartyId };
  score: number;
  /** Consecutive rounds closed without a submission; at MATCH_AFK_ROUNDS the seat stops blocking rounds. */
  idleRounds: number;
  left: boolean;
}

export type ConquestMatchLogEntry =
  | {
      turn: number;
      kind: 'election' | 'reelection';
      seat: string;
      office: ConquestOffice;
      won: boolean;
      share: number;
      rival: number;
    }
  | {
      turn: number;
      kind: 'skipped';
      seat: string;
      action: ConquestMatchActionType;
      error: ConquestMatchError;
    }
  | { turn: number; kind: 'assassinated' | 'left'; seat: string };

export interface ConquestMatch {
  version: 1;
  seed: number;
  rngStep: number;
  turn: number;
  turnLimit: number;
  electionEvery: number;
  provinces: Record<string, ConquestProvince>;
  seats: ConquestSeat[];
  log: ConquestMatchLogEntry[];
  isOver: boolean;
  winners: string[];
}

export interface ConquestSeatOptions {
  id: string;
  name: string;
  home: string;
  party: AiPartyId;
}

export interface ConquestMatchOptions {
  seats: readonly ConquestSeatOptions[];
  turnLimit?: number;
}

/** Actions a seat submits for one round, at most MATCH_ACTIONS_PER_ROUND. */
export type ConquestPlans = Readonly<Record<string, readonly ConquestMatchAction[]>>;

export type ConquestRoomStatus = 'lobby' | 'playing' | 'finished';

export interface ConquestRoomMember {
  seat: string;
  name: string;
  party: AiPartyId | null;
  home: string;
  ready: boolean;
  online: boolean;
  submitted: boolean;
}

/** What the server sends one member of an online room; `you` is that member's seat. */
export interface ConquestRoomView {
  code: string;
  status: ConquestRoomStatus;
  maxPlayers: number;
  turnSeconds: number;
  turnLimit: number;
  host: string;
  you: string;
  members: ConquestRoomMember[];
  match: ConquestMatch | null;
  plan: ConquestMatchAction[];
  deadline: number | null;
  now: number;
}

export type ConquestRoomMessage = { type: 'room'; room: ConquestRoomView } | { type: 'error'; error: string };
