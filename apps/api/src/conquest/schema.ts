import {
  CONQUEST_TRADES,
  MATCH_TURN_LIMITS,
  isAiParty,
  isProvinceId,
  isScenarioId,
  parseConquestPlan,
  parseConquestVote,
  parseEventChoice,
  parseFoundedParty,
  parsePresidentialDecision,
} from '@republica/game-engine';
import type { PlayerParty } from '@republica/game-engine';
import { isRecord } from '../http.js';
import { ROOM_LIMITS } from './limits.js';
import type { RoomCommand, TurnCommand } from './types.js';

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

const isOptionalBoolean = (value: unknown) => value === undefined || typeof value === 'boolean';

/** `null` goes back to the free career of today. */
const isOptionalScenario = (value: unknown) => value === undefined || value === null || isScenarioId(value);

const SEAT_ID = /^s\d{1,3}$/;

const isSeatId = (value: unknown): value is string => typeof value === 'string' && SEAT_ID.test(value);

/** `null` leaves the scenario's president to the game. */
const isOptionalSeat = (value: unknown) => value === undefined || value === null || isSeatId(value);

/** `null` starts without a trade. */
const isOptionalTrade = (value: unknown) =>
  value === undefined || value === null || (CONQUEST_TRADES as readonly unknown[]).includes(value);

/** `undefined` keeps the founded party, `null` drops it; anything else must be a valid party. */
function parseFounded(value: unknown): PlayerParty | null | undefined | false {
  if (value === undefined || value === null) return value;
  return parseFoundedParty(value) ?? false;
}

function parseLobby(body: Record<string, unknown>): RoomCommand | null {
  const { party, home, trade, ready, warMode, events, scenarioId, president, isPublic, bots } = body;
  const fields = [
    party,
    home,
    trade,
    ready,
    body.founded,
    warMode,
    events,
    scenarioId,
    president,
    isPublic,
    bots,
  ];
  if (fields.every((value) => value === undefined)) return null;
  const founded = parseFounded(body.founded);
  const valid =
    (party === undefined || isAiParty(party)) &&
    (home === undefined || isProvinceId(home)) &&
    isOptionalTrade(trade) &&
    isOptionalScenario(scenarioId) &&
    isOptionalSeat(president) &&
    [ready, warMode, events, isPublic].every(isOptionalBoolean) &&
    intIn(bots, ROOM_LIMITS.bots) !== null &&
    founded !== false;
  if (!valid) return null;
  const update = {
    party,
    home,
    trade,
    ready,
    founded,
    warMode,
    events,
    scenarioId,
    president,
    isPublic,
    bots,
  };
  const given = Object.entries(update).filter(([, value]) => value !== undefined);
  return { type: 'lobby', ...Object.fromEntries(given) } as RoomCommand;
}

function parseJoin(body: Record<string, unknown>): RoomCommand | null {
  const name = cleanName(body.name);
  return name ? { type: 'join', name } : null;
}

function parseRemove({ seat }: Record<string, unknown>): RoomCommand | null {
  return isSeatId(seat) ? { type: 'remove', seat } : null;
}

function parseEndTurn(body: Record<string, unknown>): TurnCommand | null {
  if (body.actions === undefined) return { type: 'end_turn' };
  const actions = parseConquestPlan(body.actions);
  return actions ? { type: 'end_turn', actions } : null;
}

export type RoomOperation =
  | 'join'
  | 'leave'
  | 'remove'
  | 'lobby'
  | 'start'
  | 'plan'
  | 'end_turn'
  | 'event'
  | 'presidential'
  | 'vote'
  | 'get';

function parseTurnCommand(operation: TurnCommand['type'], body: Record<string, unknown>): TurnCommand | null {
  switch (operation) {
    case 'plan': {
      const actions = parseConquestPlan(body.actions);
      return actions ? { type: 'plan', actions } : null;
    }
    case 'end_turn':
      return parseEndTurn(body);
    case 'event': {
      const choice = parseEventChoice(body.choice);
      return choice === null ? null : { type: 'event', choice };
    }
    case 'presidential': {
      const decision = parsePresidentialDecision(body.decision);
      return decision ? { type: 'presidential', decision } : null;
    }
    case 'vote': {
      const ballot = parseConquestVote(body);
      return ballot ? { type: 'vote', ballot } : null;
    }
  }
}

function parseForTurn(operation: TurnCommand['type'], body: Record<string, unknown>): RoomCommand | null {
  const { turn } = body;
  if (turn !== undefined && !Number.isInteger(turn)) return null;
  const command = parseTurnCommand(operation, body);
  return command && (turn === undefined ? command : { ...command, turn: turn as number });
}

/** Validates an untrusted request or socket body into a room command; the room code comes from the route. */
export function parseRoomCommand(operation: RoomOperation, body: unknown): RoomCommand | null {
  if (!isRecord(body)) return null;
  switch (operation) {
    case 'join':
      return parseJoin(body);
    case 'lobby':
      return parseLobby(body);
    case 'remove':
      return parseRemove(body);
    case 'plan':
    case 'end_turn':
    case 'event':
    case 'presidential':
    case 'vote':
      return parseForTurn(operation, body);
    case 'start':
      return { type: 'start' };
    default:
      return { type: operation };
  }
}

const SOCKET_OPERATIONS: readonly RoomOperation[] = [
  'plan',
  'end_turn',
  'event',
  'presidential',
  'vote',
  'get',
];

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
