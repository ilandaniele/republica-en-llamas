import type {
  ConquestBallot,
  ConquestMatchAction,
  ConquestPublicRoom,
  ConquestRoomView,
  ConquestTrade,
  EventChoice,
  PlayerParty,
  PresidentialDecision,
  ScenarioId,
} from '@republica/game-engine';
import { ApiError, apiGet, apiSend } from '../../../lib/api.js';
import { ensureSession } from '../../../lib/runTicket.js';

const ROOMS = 'conquest/rooms';
export const ROOM_CODE_LENGTH = 10;
/** The server caps bots here too: one seat is always the host's. */
export const ONLINE_BOTS_MAX = 5;
const SERVER_CODE = /^[a-z_]+(:[a-z_]+)?$/;

export interface CreateRoomInput {
  name: string;
  maxPlayers: number;
  turnSeconds: number;
  turnLimit: number;
}

export type RoomReply = ConquestRoomView | { closed: true };

export class RoomRequestError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

/** Server error codes like `room_full` or `plan:needs_funds` pass through; the rest become generic. */
export function roomErrorCode(error: unknown): string {
  if (error instanceof RoomRequestError) return error.code;
  if (!(error instanceof ApiError)) return 'network';
  if (error.status === 429) return 'rate_limited';
  return SERVER_CODE.test(error.message) ? error.message : 'generic';
}

/** Codes are typed loosely (lowercase, dashes, spaces); the server only accepts the 10 canonical characters. */
export function normalizeRoomCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function formatRoomCode(code: string): string {
  return code.length === ROOM_CODE_LENGTH ? `${code.slice(0, 5)}-${code.slice(5)}` : code;
}

async function withSession<T>(request: () => Promise<T>): Promise<T> {
  if (!(await ensureSession())) throw new RoomRequestError('network');
  return request();
}

export function createRoom(input: CreateRoomInput): Promise<ConquestRoomView> {
  return withSession(() => apiSend<ConquestRoomView>(ROOMS, input));
}

export function joinRoom(code: string, name: string): Promise<ConquestRoomView> {
  return withSession(() => apiSend<ConquestRoomView>(`${ROOMS}/${code}/join`, { name }));
}

export function getRoom(code: string): Promise<ConquestRoomView> {
  return apiGet<ConquestRoomView>(`${ROOMS}/${code}`, { cache: 'no-store' });
}

export function getPublicRooms(): Promise<ConquestPublicRoom[]> {
  return apiGet<ConquestPublicRoom[]>(ROOMS, { cache: 'no-store' });
}

export type RoomOperation =
  | { op: 'leave' }
  | { op: 'remove'; body: { seat: string } }
  | { op: 'start' }
  | {
      op: 'lobby';
      body: {
        party?: string;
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
      };
    }
  | { op: 'event'; body: { choice: EventChoice } }
  | { op: 'presidential'; body: { decision: PresidentialDecision } }
  | { op: 'vote'; body: { ballot: ConquestBallot } }
  | { op: 'actions'; body: { actions: ConquestMatchAction[] } }
  | { op: 'end-turn'; body: { actions: ConquestMatchAction[] } };

/** `turn` is the one the player was looking at: the server refuses an order for a turn that already closed. */
export function sendRoomOperation(code: string, operation: RoomOperation, turn?: number): Promise<RoomReply> {
  const body = 'body' in operation ? operation.body : {};
  return apiSend<RoomReply>(`${ROOMS}/${code}/${operation.op}`, { ...body, turn });
}

export function roomSocketUrl(code: string): string {
  const { protocol, host } = window.location;
  return `${protocol === 'https:' ? 'wss' : 'ws'}://${host}/api/${ROOMS}/${code}/ws`;
}
