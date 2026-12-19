import type {
  AiPartyId,
  ConquestMatch,
  ConquestMatchAction,
  ConquestRoomStatus,
  EventChoice,
  PlayerParty,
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
  ready: boolean;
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
  status: RoomStatus;
  members: RoomMember[];
  match: ConquestMatch | null;
  plans: Record<string, ConquestMatchAction[]>;
  submitted: string[];
  /** Answers to this round's event cards, by seat. */
  choices?: Record<string, EventChoice>;
  deadline: number | null;
  updatedAt: number;
}

export type RoomCommand =
  | { type: 'create'; code: string; name: string; maxPlayers: number; turnSeconds: number; turnLimit: number }
  | { type: 'join'; name: string }
  | { type: 'leave' }
  | {
      type: 'lobby';
      party?: AiPartyId;
      home?: string;
      ready?: boolean;
      founded?: PlayerParty | null;
      warMode?: boolean;
      events?: boolean;
    }
  | { type: 'start' }
  | { type: 'plan'; actions: ConquestMatchAction[] }
  | { type: 'end_turn'; actions?: ConquestMatchAction[] }
  | { type: 'event'; choice: EventChoice }
  | { type: 'get' };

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
