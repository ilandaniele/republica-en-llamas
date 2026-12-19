import { MATCH_TURN_LIMITS, isAiParty, isProvinceId, parseConquestPlan } from '@republica/game-engine';
import { isRecord } from '../http.js';
import { ROOM_LIMITS } from './limits.js';
import type { RoomCommand } from './types.js';

/** Display name without control or invisible characters; React escapes it on render. */
export function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value
    .replace(/[\p{C}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, ROOM_LIMITS.nameLength);
  return name || null;
}

function intIn(value: unknown, range: { min: number; max: number; default: number }): number | null {
  if (value === undefined) return range.default;
  return Number.isInteger(value) && (value as number) >= range.min && (value as number) <= range.max
    ? (value as number)
    : null;
}

export type CreateRoomOptions = Omit<Extract<RoomCommand, { type: 'create' }>, 'code' | 'type'>;

export function parseCreateRoom(body: unknown): CreateRoomOptions | null {
  if (!isRecord(body)) return null;
  const name = cleanName(body.name);
  const maxPlayers = intIn(body.maxPlayers, { ...ROOM_LIMITS.players, default: ROOM_LIMITS.players.max });
  const turnSeconds = intIn(body.turnSeconds, ROOM_LIMITS.turnSeconds);
  const turnLimit = intIn(body.turnLimit, MATCH_TURN_LIMITS);
  if (!name || maxPlayers === null || turnSeconds === null || turnLimit === null) return null;
  return { name, maxPlayers, turnSeconds, turnLimit };
}

function parseLobby(body: Record<string, unknown>): RoomCommand | null {
  const { party, home, ready } = body;
  if (party === undefined && home === undefined && ready === undefined) return null;
  if (party !== undefined && !isAiParty(party)) return null;
  if (home !== undefined && !isProvinceId(home)) return null;
  if (ready !== undefined && typeof ready !== 'boolean') return null;
  return {
    type: 'lobby',
    ...(party !== undefined && { party }),
    ...(home !== undefined && { home }),
    ...(ready !== undefined && { ready }),
  };
}

function parseEndTurn(body: Record<string, unknown>): RoomCommand | null {
  if (body.actions === undefined) return { type: 'end_turn' };
  const actions = parseConquestPlan(body.actions);
  return actions ? { type: 'end_turn', actions } : null;
}

export type RoomOperation = 'join' | 'leave' | 'lobby' | 'start' | 'plan' | 'end_turn' | 'get';

/** Validates an untrusted request or socket body into a room command; the room code comes from the route. */
export function parseRoomCommand(operation: RoomOperation, body: unknown): RoomCommand | null {
  if (!isRecord(body)) return null;
  switch (operation) {
    case 'join': {
      const name = cleanName(body.name);
      return name ? { type: 'join', name } : null;
    }
    case 'lobby':
      return parseLobby(body);
    case 'plan': {
      const actions = parseConquestPlan(body.actions);
      return actions ? { type: 'plan', actions } : null;
    }
    case 'end_turn':
      return parseEndTurn(body);
    default:
      return { type: operation };
  }
}

const SOCKET_OPERATIONS: readonly RoomOperation[] = ['plan', 'end_turn', 'get'];

/** Socket messages carry `type`; only in-game commands are accepted there. */
export function parseSocketCommand(raw: string): RoomCommand | null {
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(body) || !SOCKET_OPERATIONS.includes(body.type as RoomOperation)) return null;
  return parseRoomCommand(body.type as RoomOperation, body);
}
