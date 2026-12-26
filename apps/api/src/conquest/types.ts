import type {
  AiPartyId,
  ConquestBallot,
  ConquestMatch,
  ConquestMatchAction,
  ConquestRankingStatus,
  ConquestRoomStatus,
  ConquestTrade,
  EventChoice,
  PlayerParty,
  PresidentialDecision,
  ScenarioId,
} from '@republica/game-engine';

export type RoomStatus = ConquestRoomStatus;

export interface RoomMember {
  userId: string;
  seat: string;
  name: string;
  party: AiPartyId | null;
  /** Party founded in the lobby; it takes over the `party` slot on the map. */
  founded?: PlayerParty | null;
  home: string;
  /** What the member does for a living; missing in rooms stored before trades came online. */
  trade?: ConquestTrade | null;
  ready: boolean;
  /** Added by the host and played by the engine; it has no user id. */
  bot?: boolean;
}

export interface RankedPlayer {
  userId: string;
  /** Played it to the end, without leaving or being covered for. */
  present: boolean;
  won: boolean;
  score: number;
}

/** A finished match on its way to the ranking; `pending` until D1 has answered. */
export interface RoomRanking {
  status: Exclude<ConquestRankingStatus, 'guest' | 'absent'>;
  players: RankedPlayer[];
  /** UTC day the match ended. */
  playedOn: string;
  /** Which players are signed-in accounts, known once settled. */
  accounts?: string[];
}

export interface RoomRecord {
  code: string;
  host: string;
  maxPlayers: number;
  turnSeconds: number;
  turnLimit: number;
  /** Host options; missing in rooms stored before war and events came online. */
  warMode?: boolean;
  events?: boolean;
  /** Historical start picked by the host; missing means the free career of today. */
  scenarioId?: ScenarioId | null;
  /** Seat that starts as the scenario's sitting president; missing or null means nobody. */
  president?: string | null;
  /** Listed for strangers while it waits for players; private unless the host says otherwise. */
  isPublic?: boolean;
  /** Missing in rooms stored before the public list. */
  openedAt?: number;
  status: RoomStatus;
  members: RoomMember[];
  /** User ids the host sent away, newest last; they cannot join again. Never leaves the room. */
  removed?: string[];
  match: ConquestMatch | null;
  plans: Record<string, ConquestMatchAction[]>;
  submitted: string[];
  /** Answers to this round's event cards, by seat. */
  choices?: Record<string, EventChoice>;
  /** Answers to this round's classic presidential cards, by seat. */
  decisions?: Record<string, PresidentialDecision>;
  /** Ballots of an election round, by seat. */
  votes?: Record<string, ConquestBallot>;
  /** Missing until the match ends, and in rooms that ended before the online ranking. */
  ranking?: RoomRanking;
  deadline: number | null;
  updatedAt: number;
}

export type RoomCommand =
  | { type: 'create'; code: string; name: string; maxPlayers: number; turnSeconds: number; turnLimit: number }
  | { type: 'join'; name: string }
  | { type: 'leave' }
  /** The host sends another person away from the lobby. */
  | { type: 'remove'; seat: string }
  | {
      type: 'lobby';
      party?: AiPartyId;
      home?: string;
      trade?: ConquestTrade | null;
      ready?: boolean;
      founded?: PlayerParty | null;
      warMode?: boolean;
      events?: boolean;
      scenarioId?: ScenarioId | null;
      president?: string | null;
      isPublic?: boolean;
      bots?: number;
    }
  /** `entitlements` are the host's, read from D1 by the Worker; never taken from the request body. */
  | { type: 'start'; entitlements?: readonly string[] }
  | (TurnCommand & ForTurn)
  | { type: 'get' };

/** The turn the player was looking at; clients from before it do not send one. */
interface ForTurn {
  turn?: number;
}

export type TurnCommand =
  | { type: 'plan'; actions: ConquestMatchAction[] }
  | { type: 'end_turn'; actions?: ConquestMatchAction[] }
  | { type: 'event'; choice: EventChoice }
  | { type: 'presidential'; decision: PresidentialDecision }
  | { type: 'vote'; ballot: ConquestBallot };

export interface RoomClock {
  now: number;
  seed: number;
}

export class RoomError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}
