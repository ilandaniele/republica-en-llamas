import { canPlayScenario } from '@republica/game-engine';
import { requireUser, userEntitlements } from '../context.js';
import type { RouteContext } from '../context.js';
import type { SessionUser } from '../auth.js';
import { ROOM_SESSION_HEADER, ROOM_USER_HEADER } from '../conquest/ConquestRoom.js';
import type { RoomCommandRequest } from '../conquest/ConquestRoom.js';
import { ROOM_LIMITS, isRoomCode, newRoomCode } from '../conquest/limits.js';
import { listPublicRooms } from '../conquest/listing.js';
import { onlineLeaderboard } from '../conquest/ranking.js';
import { parseCreateRoom, parseRoomCommand } from '../conquest/schema.js';
import type { RoomOperation } from '../conquest/schema.js';
import type { RoomCommand } from '../conquest/types.js';
import { allowedOrigins, assertAllowedOrigin, json, readJsonBody, RequestError } from '../http.js';
import { enforceUserRateLimit } from '../rateLimit.js';

export const CONQUEST_ROOMS_PATH = '/api/conquest/rooms';

const OPERATIONS: Readonly<Record<string, RoomOperation>> = {
  join: 'join',
  leave: 'leave',
  remove: 'remove',
  lobby: 'lobby',
  start: 'start',
  actions: 'plan',
  'end-turn': 'end_turn',
  event: 'event',
  presidential: 'presidential',
  vote: 'vote',
};

export function isConquestRoomPath(pathname: string): boolean {
  return pathname === CONQUEST_ROOMS_PATH || pathname.startsWith(`${CONQUEST_ROOMS_PATH}/`);
}

function roomStub(ctx: RouteContext, code: string): DurableObjectStub {
  const rooms = ctx.env.CONQUEST_ROOMS;
  if (!rooms) throw new RequestError(503, 'Service unavailable');
  return rooms.get(rooms.idFromName(code));
}

function send(stub: DurableObjectStub, request: RoomCommandRequest): Promise<Response> {
  return stub.fetch('https://conquest-room/command', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
  });
}

async function createRoom(ctx: RouteContext, userId: string): Promise<Response> {
  await enforceUserRateLimit(ctx.env.DB, userId, 'conquest-create');
  const options = parseCreateRoom(await readJsonBody(ctx.request, ROOM_LIMITS.bodyBytes));
  if (!options) throw new RequestError(400, 'Malformed room');
  for (let attempt = 0; attempt < 2; attempt++) {
    const code = newRoomCode();
    const response = await send(roomStub(ctx, code), {
      userId,
      command: { type: 'create', code, ...options },
    });
    if (response.status !== 409) return response;
  }
  throw new RequestError(503, 'Service unavailable');
}

/** Cookies ride along on WebSocket upgrades, so the origin is checked even though it is a GET. */
function connectSocket(ctx: RouteContext, code: string, user: SessionUser): Promise<Response> {
  const { request, env } = ctx;
  if (!request.headers.has('Origin')) throw new RequestError(403, 'Origin not allowed');
  assertAllowedOrigin(request, allowedOrigins(env.WEB_URL, env.ALLOWED_ORIGINS));
  if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
    throw new RequestError(426, 'Expected a WebSocket upgrade');
  const headers = new Headers(request.headers);
  headers.set(ROOM_USER_HEADER, user.id);
  headers.set(ROOM_SESSION_HEADER, user.sessionId);
  return roomStub(ctx, code).fetch('https://conquest-room/ws', { headers });
}

/**
 * Scenario starts are paid: the host's entitlements come from D1 for the session user, both when a
 * scenario is picked and again on start (the room re-checks them then).
 */
async function withEntitlements(
  ctx: RouteContext,
  userId: string,
  command: RoomCommand,
): Promise<RoomCommand> {
  if (command.type === 'start')
    return { ...command, entitlements: await userEntitlements(ctx.env.DB, userId) };
  if (command.type !== 'lobby' || !command.scenarioId) return command;
  if (!canPlayScenario(command.scenarioId, await userEntitlements(ctx.env.DB, userId)))
    throw new RequestError(403, 'scenario_locked');
  return command;
}

async function memberCommand(
  ctx: RouteContext,
  operation: RoomOperation,
  userId: string,
): Promise<RoomCommand> {
  if (operation === 'get') return { type: 'get' };
  const body = await readJsonBody(ctx.request, ROOM_LIMITS.bodyBytes);
  const command = parseRoomCommand(operation, body);
  if (!command) throw new RequestError(400, 'Malformed command');
  await enforceUserRateLimit(ctx.env.DB, userId, operation === 'join' ? 'conquest-join' : 'conquest-command');
  return withEntitlements(ctx, userId, command);
}

function routeOperation(method: string, action: string | undefined): RoomOperation | 'ws' | null {
  if (method === 'GET') return action === undefined ? 'get' : action === 'ws' ? 'ws' : null;
  return method === 'POST' && action ? (OPERATIONS[action] ?? null) : null;
}

/** GET /api/conquest/rooms: the public rooms waiting for players, for anyone, like the rankings. */
export async function publicConquestRooms({ env }: RouteContext): Promise<Response> {
  return json(await listPublicRooms(env.DB, Date.now()));
}

/** GET /api/conquest/online-leaderboard: wins in finished online matches, by public name only. */
export async function conquestOnlineLeaderboard({ env }: RouteContext): Promise<Response> {
  return json(await onlineLeaderboard(env.DB), 200, { 'Cache-Control': 'no-cache' });
}

/**
 * /api/conquest/rooms: POST creates a room; /:code is GET (state), /:code/ws (socket) and
 * POST /:code/{join,leave,remove,lobby,start,actions,end-turn,event,presidential,vote}. The session user id is
 * the only identity passed to the room; membership and every game rule are checked inside it.
 */
export async function conquestRooms(ctx: RouteContext): Promise<Response> {
  const { request, url } = ctx;
  const [code, action, ...rest] = url.pathname.slice(CONQUEST_ROOMS_PATH.length + 1).split('/');
  const user = await requireUser(ctx);
  if (!code && request.method === 'POST' && url.pathname === CONQUEST_ROOMS_PATH)
    return createRoom(ctx, user.id);
  const operation = routeOperation(request.method, action);
  if (!isRoomCode(code) || rest.length || !operation) throw new RequestError(404, 'Not found');
  if (operation === 'ws') {
    await enforceUserRateLimit(ctx.env.DB, user.id, 'conquest-join');
    return connectSocket(ctx, code, user);
  }
  const command = await memberCommand(ctx, operation, user.id);
  return send(roomStub(ctx, code), { userId: user.id, command });
}
