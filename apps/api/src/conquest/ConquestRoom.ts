import { isSessionOpen } from '../auth.js';
import { guestsOf } from '../guestLinks.js';
import { json } from '../http.js';
import type { Env } from '../env.js';
import { ROOM_LIMITS, randomSeed } from './limits.js';
import { publishListing, roomListing, withdrawListing } from './listing.js';
import type { RoomListing } from './listing.js';
import { recordRanking } from './ranking.js';
import {
  absenceReason,
  adoptSeat,
  advanceOnDeadline,
  applyRoomCommand,
  findMember,
  upgradeRoom,
} from './room.js';
import { parseSocketCommand } from './schema.js';
import { RoomError } from './types.js';
import type { RoomCommand, RoomRecord } from './types.js';
import { roomView } from './view.js';

export const ROOM_USER_HEADER = 'X-Conquest-User';
export const ROOM_SESSION_HEADER = 'X-Conquest-Session';
const ROOM_KEY = 'room';
/** What the public list last heard from this room. */
const LISTING_KEY = 'listing';
const OPEN = 1;
const POLICY_VIOLATION = 1008;

interface SocketAttachment {
  userId: string;
  sessionId: string;
  windowStart: number;
  count: number;
}

export interface RoomCommandRequest {
  userId: string;
  command: RoomCommand;
}

const isWindowOver = ({ windowStart }: SocketAttachment): boolean =>
  Date.now() - windowStart >= ROOM_LIMITS.messageWindowMs;

function errorJson(error: unknown): Response {
  if (error instanceof RoomError) return json({ error: error.code }, error.status);
  console.error({ event: 'conquest_room_failed', message: error instanceof Error ? error.message : '' });
  return json({ error: 'internal' }, 500);
}

/**
 * One online Conquest match. Holds the authoritative room record in SQLite-backed storage,
 * applies commands with the engine and pushes each member their own view over hibernating sockets.
 * Only the Worker can reach it, and it sets the user id from the verified session.
 */
export class ConquestRoom implements DurableObject {
  private listed: Promise<void> = Promise.resolve();

  constructor(
    private readonly ctx: DurableObjectState,
    private readonly env: Env,
  ) {
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/ws') return this.acceptSocket(request);
    if (pathname === '/command' && request.method === 'POST') {
      const { userId, command } = (await request.json()) as RoomCommandRequest;
      try {
        const room = await this.run(userId, command);
        const inside = room && findMember(room, userId);
        return json(inside ? roomView(room, userId, this.online(), Date.now()) : { closed: true });
      } catch (error) {
        return errorJson(error);
      }
    }
    return json({ error: 'not_found' }, 404);
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    const attachment = ws.deserializeAttachment() as SocketAttachment;
    if (typeof message !== 'string' || message.length > ROOM_LIMITS.messageBytes) {
      ws.close(POLICY_VIOLATION, 'message_too_large');
      return;
    }
    if (!this.allowMessage(ws, attachment)) {
      ws.send(JSON.stringify({ type: 'error', error: 'rate_limited' }));
      return;
    }
    const command = parseSocketCommand(message);
    if (!command) {
      ws.send(JSON.stringify({ type: 'error', error: 'bad_message' }));
      return;
    }
    try {
      if (isWindowOver(attachment) && !(await isSessionOpen(this.env.DB, attachment.sessionId))) {
        ws.close(POLICY_VIOLATION, 'signed_out');
        return;
      }
      const room = await this.run(attachment.userId, command);
      if (command.type === 'get' && room) this.sendView(ws, room);
    } catch (error) {
      ws.send(JSON.stringify({ type: 'error', error: error instanceof RoomError ? error.code : 'internal' }));
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    try {
      ws.close(code, reason);
    } catch {
      // Already closed by the runtime.
    }
    const room = await this.load();
    if (!room) return;
    this.broadcast(room);
    await this.syncListing();
  }

  async alarm(): Promise<void> {
    const room = await this.load();
    if (!room) return;
    const now = Date.now();
    if (room.status === 'playing') {
      await this.save(advanceOnDeadline(room, now));
      return;
    }
    await this.settleRanking();
    const current = await this.load();
    if (!current) return;
    if (now >= this.expiresAt(current)) await this.close();
    else await this.ctx.storage.setAlarm(this.wakeAt(current));
  }

  private async acceptSocket(request: Request): Promise<Response> {
    const userId = request.headers.get(ROOM_USER_HEADER);
    const room = await this.loadFor(userId ?? '');
    if (!room) return json({ error: 'room_not_found' }, 404);
    if (!userId || !findMember(room, userId)) return json({ error: absenceReason(room, userId ?? '') }, 403);
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
      return json({ error: 'upgrade_required' }, 426);
    this.trimSockets(userId);
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server, [userId]);
    const sessionId = request.headers.get(ROOM_SESSION_HEADER) ?? '';
    server.serializeAttachment({
      userId,
      sessionId,
      windowStart: Date.now(),
      count: 0,
    } satisfies SocketAttachment);
    this.broadcast(room);
    await this.syncListing();
    return new Response(null, { status: 101, webSocket: client });
  }

  /** Keeps the newest sockets per user and per room so one client cannot pile them up. */
  private trimSockets(userId: string): void {
    const own = this.ctx.getWebSockets(userId);
    const all = this.ctx.getWebSockets();
    const excess = [
      ...own.slice(0, Math.max(0, own.length - ROOM_LIMITS.socketsPerUser + 1)),
      ...all.slice(0, Math.max(0, all.length - ROOM_LIMITS.socketsPerRoom + 1)),
    ];
    for (const ws of new Set(excess)) ws.close(POLICY_VIOLATION, 'too_many_sockets');
  }

  private allowMessage(ws: WebSocket, attachment: SocketAttachment): boolean {
    const next = isWindowOver(attachment)
      ? { ...attachment, windowStart: Date.now(), count: 1 }
      : { ...attachment, count: attachment.count + 1 };
    ws.serializeAttachment(next);
    if (next.count > ROOM_LIMITS.messagesPerWindow * 3) ws.close(POLICY_VIOLATION, 'rate_limited');
    return next.count <= ROOM_LIMITS.messagesPerWindow;
  }

  private async run(userId: string, command: RoomCommand): Promise<RoomRecord | null> {
    const current = await this.loadFor(userId);
    const next = applyRoomCommand(current, userId, command, { now: Date.now(), seed: randomSeed() });
    if (next === current) return current;
    if (next) await this.save(next);
    else await this.close();
    return this.load();
  }

  private async load(): Promise<RoomRecord | null> {
    const stored = await this.ctx.storage.get<RoomRecord>(ROOM_KEY);
    return stored ? upgradeRoom(stored) : null;
  }

  /** The room, with the seat this person took as a guest already theirs. */
  private async loadFor(userId: string): Promise<RoomRecord | null> {
    const room = await this.load();
    if (!room || !userId || findMember(room, userId)) return room;
    const guests = await guestsOf(this.env.DB, userId).catch((error: unknown) => {
      console.error({ event: 'conquest_guest_links_failed', message: String(error) });
      return [];
    });
    const current = await this.load();
    const adopted = current && adoptSeat(current, userId, guests);
    if (!adopted || adopted === current) return current;
    await this.save(adopted);
    return this.load();
  }

  private async save(room: RoomRecord): Promise<void> {
    await this.ctx.storage.put(ROOM_KEY, room);
    await this.ctx.storage.setAlarm(this.wakeAt(room));
    this.broadcast(room);
    await this.syncListing();
    await this.settleRanking();
  }

  /** Writes a match that just ended to the ranking and tells everyone; the alarm retries if D1 is down. */
  private async settleRanking(): Promise<void> {
    const room = await this.load();
    if (room?.ranking?.status !== 'pending') return;
    try {
      const settled = await recordRanking(this.env.DB, room.code, room.ranking);
      const current = await this.load();
      if (current) await this.save({ ...current, ranking: { ...room.ranking, ...settled } });
    } catch (error) {
      console.error({ event: 'conquest_ranking_failed', message: String(error) });
    }
  }

  /** Brings the public list up to date, one write at a time and only when the room looks different there. */
  private syncListing(): Promise<void> {
    this.listed = this.listed
      .then(() => this.updateListing())
      .catch((error: unknown) => console.error({ event: 'conquest_listing_failed', message: String(error) }));
    return this.listed;
  }

  private async updateListing(): Promise<void> {
    const { storage } = this.ctx;
    const before = await storage.get<RoomListing>(LISTING_KEY);
    const next = roomListing(await this.load(), this.online());
    if (JSON.stringify(before ?? null) === JSON.stringify(next)) return;
    if (next) {
      await publishListing(this.env.DB, next);
      await storage.put(LISTING_KEY, next);
    } else if (before) {
      await withdrawListing(this.env.DB, before.code);
      await storage.delete(LISTING_KEY);
    }
  }

  private wakeAt(room: RoomRecord): number {
    if (room.status === 'playing' && room.deadline !== null) return room.deadline;
    const expiry = this.expiresAt(room);
    return room.ranking?.status === 'pending'
      ? Math.min(expiry, Date.now() + ROOM_LIMITS.rankingRetryMs)
      : expiry;
  }

  private expiresAt({ status, updatedAt }: RoomRecord): number {
    return updatedAt + (status === 'lobby' ? ROOM_LIMITS.lobbyTtlMs : ROOM_LIMITS.finishedTtlMs);
  }

  private async close(): Promise<void> {
    for (const ws of this.ctx.getWebSockets()) ws.close(1000, 'room_closed');
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.delete(ROOM_KEY);
    await this.syncListing();
    await this.ctx.storage.deleteAll();
  }

  private openSockets(): WebSocket[] {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === OPEN);
  }

  private online(): Set<string> {
    return new Set(this.openSockets().map((ws) => (ws.deserializeAttachment() as SocketAttachment).userId));
  }

  private sendView(ws: WebSocket, room: RoomRecord, online = this.online()): void {
    const { userId } = ws.deserializeAttachment() as SocketAttachment;
    if (!findMember(room, userId)) {
      ws.close(1000, absenceReason(room, userId));
      return;
    }
    try {
      ws.send(JSON.stringify({ type: 'room', room: roomView(room, userId, online, Date.now()) }));
    } catch {
      // The runtime reports the closed socket through webSocketClose.
    }
  }

  private broadcast(room: RoomRecord): void {
    const online = this.online();
    for (const ws of this.openSockets()) this.sendView(ws, room, online);
  }
}
