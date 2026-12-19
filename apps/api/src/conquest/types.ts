import type {
  AiPartyId,
  ConquestMatch,
  ConquestMatchAction,
  ConquestRoomStatus,
} from '@republica/game-engine';

export type RoomStatus = ConquestRoomStatus;

export interface RoomMember {
  userId: string;
  seat: string;
  name: string;
  party: AiPartyId | null;
  home: string;
  ready: boolean;
}

export interface RoomRecord {
  code: string;
  host: string;
  maxPlayers: number;
  turnSeconds: number;
  turnLimit: number;
  status: RoomStatus;
  members: RoomMember[];
  match: ConquestMatch | null;
  plans: Record<string, ConquestMatchAction[]>;
  submitted: string[];
  deadline: number | null;
  updatedAt: number;
}

export type RoomCommand =
  | { type: 'create'; code: string; name: string; maxPlayers: number; turnSeconds: number; turnLimit: number }
  | { type: 'join'; name: string }
  | { type: 'leave' }
  | { type: 'lobby'; party?: AiPartyId; home?: string; ready?: boolean }
  | { type: 'start' }
  | { type: 'plan'; actions: ConquestMatchAction[] }
  | { type: 'end_turn'; actions?: ConquestMatchAction[] }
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
