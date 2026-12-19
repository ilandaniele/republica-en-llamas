import {
  AI_PARTIES,
  CAPITAL,
  conquestPlanError,
  createConquestMatch,
  isRoundReady,
  leaveConquestMatch,
  resolveConquestRound,
} from '@republica/game-engine';
import type { AiPartyId, ConquestMatch, ConquestMatchAction } from '@republica/game-engine';
import { ROOM_LIMITS } from './limits.js';
import { RoomError } from './types.js';
import type { RoomClock, RoomCommand, RoomMember, RoomRecord } from './types.js';

type Command<T extends RoomCommand['type']> = Extract<RoomCommand, { type: T }>;

export function findMember(room: RoomRecord, userId: string): RoomMember | undefined {
  return room.members.find((member) => member.userId === userId);
}

function requireMember(room: RoomRecord, userId: string): RoomMember {
  const member = findMember(room, userId);
  if (!member) throw new RoomError(403, 'not_member');
  return member;
}

function requireStatus(room: RoomRecord, status: RoomRecord['status']): void {
  if (room.status !== status) throw new RoomError(409, status === 'lobby' ? 'game_started' : 'not_playing');
}

function freeSeat(room: RoomRecord): string {
  const used = new Set(room.members.map((member) => member.seat));
  for (let index = 1; ; index++) if (!used.has(`s${index}`)) return `s${index}`;
}

function freeParty(room: RoomRecord): AiPartyId | null {
  return AI_PARTIES.find((party) => !room.members.some((member) => member.party === party)) ?? null;
}

function newMember(room: RoomRecord, userId: string, name: string): RoomMember {
  return { userId, seat: freeSeat(room), name, party: freeParty(room), home: CAPITAL, ready: false };
}

function createRoom(command: Command<'create'>, userId: string, now: number): RoomRecord {
  const room: RoomRecord = {
    code: command.code,
    host: 's1',
    maxPlayers: command.maxPlayers,
    turnSeconds: command.turnSeconds,
    turnLimit: command.turnLimit,
    status: 'lobby',
    members: [],
    match: null,
    plans: {},
    submitted: [],
    deadline: null,
    updatedAt: now,
  };
  return { ...room, members: [newMember(room, userId, command.name)] };
}

function join(room: RoomRecord, userId: string, name: string): RoomRecord {
  if (findMember(room, userId)) return room;
  requireStatus(room, 'lobby');
  if (room.members.length >= room.maxPlayers) throw new RoomError(409, 'room_full');
  return { ...room, members: [...room.members, newMember(room, userId, name)] };
}

function updateMember(room: RoomRecord, seat: string, update: Partial<RoomMember>): RoomRecord {
  return {
    ...room,
    members: room.members.map((member) => (member.seat === seat ? { ...member, ...update } : member)),
  };
}

function lobby(room: RoomRecord, userId: string, command: Command<'lobby'>): RoomRecord {
  requireStatus(room, 'lobby');
  const member = requireMember(room, userId);
  const { type: _type, ...update } = command;
  if (update.party && room.members.some((other) => other !== member && other.party === update.party))
    throw new RoomError(409, 'party_taken');
  return updateMember(room, member.seat, update);
}

function start(room: RoomRecord, userId: string, clock: RoomClock): RoomRecord {
  requireStatus(room, 'lobby');
  if (requireMember(room, userId).seat !== room.host) throw new RoomError(403, 'not_host');
  if (room.members.length < ROOM_LIMITS.players.min) throw new RoomError(409, 'too_few_players');
  if (room.members.some((member) => member.seat !== room.host && !member.ready))
    throw new RoomError(409, 'not_ready');
  const seats = room.members.map(({ seat, name, home, party }) => ({ id: seat, name, home, party: party! }));
  const match = createConquestMatch(clock.seed, { seats, turnLimit: room.turnLimit });
  return { ...room, status: 'playing', match, deadline: clock.now + room.turnSeconds * 1000 };
}

function resolveRound(room: RoomRecord, now: number): RoomRecord {
  const plans = Object.fromEntries(room.submitted.map((seat) => [seat, room.plans[seat] ?? []]));
  const match = resolveConquestRound(room.match!, plans);
  return settle({ ...room, match, plans: {}, submitted: [] }, now);
}

function settle(room: RoomRecord, now: number): RoomRecord {
  if (room.match!.isOver) return { ...room, status: 'finished', deadline: null };
  return { ...room, deadline: room.deadline ?? now + room.turnSeconds * 1000 };
}

function resolveIfReady(room: RoomRecord, now: number): RoomRecord {
  return isRoundReady(room.match!, room.submitted)
    ? resolveRound({ ...room, deadline: null }, now)
    : settle(room, now);
}

function checkedPlan(match: ConquestMatch, seat: string, actions: ConquestMatchAction[]) {
  const error = conquestPlanError(match, seat, actions);
  if (error) throw new RoomError(422, `plan:${error.error}`);
  return actions;
}

function plan(room: RoomRecord, userId: string, actions: ConquestMatchAction[] | undefined): RoomRecord {
  requireStatus(room, 'playing');
  const { seat } = requireMember(room, userId);
  if (room.submitted.includes(seat)) throw new RoomError(409, 'already_submitted');
  const planned = checkedPlan(room.match!, seat, actions ?? room.plans[seat] ?? []);
  return { ...room, plans: { ...room.plans, [seat]: planned } };
}

function endTurn(room: RoomRecord, userId: string, command: Command<'end_turn'>, now: number): RoomRecord {
  const planned = plan(room, userId, command.actions);
  const { seat } = requireMember(room, userId);
  return resolveIfReady({ ...planned, submitted: [...planned.submitted, seat] }, now);
}

function leave(room: RoomRecord, userId: string, now: number): RoomRecord | null {
  const { seat } = requireMember(room, userId);
  if (room.status === 'playing') {
    const { [seat]: _dropped, ...plans } = room.plans;
    const match = leaveConquestMatch(room.match!, seat);
    const submitted = room.submitted.filter((id) => id !== seat);
    return resolveIfReady({ ...room, match, plans, submitted }, now);
  }
  const members = room.members.filter((member) => member.seat !== seat);
  if (!members.length) return null;
  const host = members.some((member) => member.seat === room.host) ? room.host : members[0]!.seat;
  return { ...room, members, host };
}

/** Closes the round when its timer ran out: whoever did not end the turn passes. */
export function advanceOnDeadline(room: RoomRecord, now: number): RoomRecord {
  if (room.status !== 'playing' || room.deadline === null || now < room.deadline) return room;
  return { ...resolveRound(room, now), updatedAt: now };
}

function mutate(room: RoomRecord, userId: string, command: RoomCommand, clock: RoomClock): RoomRecord | null {
  switch (command.type) {
    case 'join':
      return join(room, userId, command.name);
    case 'lobby':
      return lobby(room, userId, command);
    case 'start':
      return start(room, userId, clock);
    case 'plan':
      return plan(room, userId, command.actions);
    case 'end_turn':
      return endTurn(room, userId, command, clock.now);
    case 'leave':
      return leave(room, userId, clock.now);
    default:
      requireMember(room, userId);
      return room;
  }
}

/**
 * Applies one member command to the room. The user id always comes from the verified session,
 * never from the request body. Returns null when the last member leaves the lobby.
 */
export function applyRoomCommand(
  room: RoomRecord | null,
  userId: string,
  command: RoomCommand,
  clock: RoomClock,
): RoomRecord | null {
  if (command.type === 'create') {
    if (room) throw new RoomError(409, 'room_exists');
    return createRoom(command, userId, clock.now);
  }
  if (!room) throw new RoomError(404, 'room_not_found');
  const next = mutate(room, userId, command, clock);
  return next && next !== room ? { ...next, updatedAt: clock.now } : next;
}
