import {
  canPlayScenario,
  conquestPlanError,
  createConquestMatch,
  eventChoiceError,
  foundedPartyKey,
  isRoundReady,
  leaveConquestMatch,
  migrateConquestMatch,
  resolveConquestRound,
  scenarioDrawnParties,
  scenarioPresidentSeat,
  seatPresidentialError,
  seatVoteError,
} from '@republica/game-engine';
import type {
  ConquestBallot,
  ConquestMatch,
  ConquestMatchAction,
  EventChoice,
  PlayerParty,
  PresidentialDecision,
} from '@republica/game-engine';
import { ROOM_LIMITS } from './limits.js';
import { changedOptions, isSameOptions, roomOptions, splitLobbyCommand } from './options.js';
import type { RoomOptions } from './options.js';
import { finalRanking } from './ranking.js';
import { botCount, freeParty, humans, newMember, withBots } from './seating.js';
import { RoomError } from './types.js';
import type { RoomClock, RoomCommand, RoomMember, RoomRecord } from './types.js';

type Command<T extends RoomCommand['type']> = Extract<RoomCommand, { type: T }>;

/** The person behind a user id; bots belong to nobody. */
export function findMember(room: RoomRecord, userId: string): RoomMember | undefined {
  return humans(room).find((member) => member.userId === userId);
}

/** A guest who signed in keeps the seat: it goes to the account. Returns the same room if there is none. */
export function adoptSeat(room: RoomRecord, userId: string, guests: readonly string[]): RoomRecord {
  const seat = humans(room).find((member) => guests.includes(member.userId))?.seat;
  return seat ? updateMember(room, seat, { userId }) : room;
}

/** Brings a room stored by an earlier version up to date; returns the same one if it already is. */
export function upgradeRoom(room: RoomRecord): RoomRecord {
  const match = room.match && migrateConquestMatch(room.match);
  return match === room.match ? room : { ...room, match };
}

/** Why someone outside the room is outside. */
export const absenceReason = (room: RoomRecord, userId: string): 'removed' | 'not_member' =>
  room.removed?.includes(userId) ? 'removed' : 'not_member';

function requireMember(room: RoomRecord, userId: string): RoomMember {
  const member = findMember(room, userId);
  if (!member) throw new RoomError(403, absenceReason(room, userId));
  return member;
}

function requireStatus(room: RoomRecord, status: RoomRecord['status']): void {
  if (room.status !== status) throw new RoomError(409, status === 'lobby' ? 'game_started' : 'not_playing');
}

function createRoom(command: Command<'create'>, userId: string, now: number): RoomRecord {
  const room: RoomRecord = {
    code: command.code,
    host: 's1',
    maxPlayers: command.maxPlayers,
    turnSeconds: command.turnSeconds,
    turnLimit: command.turnLimit,
    warMode: false,
    events: true,
    status: 'lobby',
    members: [],
    match: null,
    plans: {},
    submitted: [],
    choices: {},
    deadline: null,
    openedAt: now,
    updatedAt: now,
  };
  return { ...room, members: [newMember(room, userId, command.name)] };
}

function join(room: RoomRecord, userId: string, name: string): RoomRecord {
  if (findMember(room, userId)) return room;
  requireStatus(room, 'lobby');
  if (absenceReason(room, userId) === 'removed') throw new RoomError(403, 'removed');
  if (humans(room).length >= room.maxPlayers) throw new RoomError(409, 'room_full');
  const people = withBots(room, 0);
  const member = newMember(people, userId, name);
  if (!member.party) throw new RoomError(409, 'room_full');
  const joined = { ...people, members: [...people.members, member] };
  return withBots(joined, botCount(room));
}

function updateMember(room: RoomRecord, seat: string, update: Partial<RoomMember>): RoomRecord {
  return {
    ...room,
    members: room.members.map((member) => (member.seat === seat ? { ...member, ...update } : member)),
  };
}

/**
 * Host-only room options; changing the rules asks everyone to confirm Ready again. The Worker has already
 * checked the host's entitlement for a scenario, and `start` checks it again.
 */
function setOptions(room: RoomRecord, member: RoomMember, asked: Partial<RoomOptions>): RoomRecord {
  if (!Object.keys(asked).length) return room;
  if (member.seat !== room.host) throw new RoomError(403, 'not_host');
  const current = roomOptions(room);
  const options = changedOptions(current, asked);
  if (humans(room).length + options.bots > room.maxPlayers) throw new RoomError(409, 'room_full');
  if (isSameOptions(current, options)) return room;
  const { bots, ...rules } = options;
  if (isSameOptions({ ...current, isPublic: options.isPublic }, options))
    return { ...room, isPublic: options.isPublic };
  const members = humans(room).map((other) =>
    other.seat === room.host ? other : { ...other, ready: false },
  );
  return withBots(moveOffDrawnParties(seatPresident({ ...room, ...rules, members })), bots);
}

/** Puts the member picked as sitting president in that role; whoever led the governing party moves over. */
function seatPresident(room: RoomRecord): RoomRecord {
  const { president, scenarioId } = room;
  if (!president) return room;
  if (!scenarioId) throw new RoomError(409, 'president_needs_scenario');
  if (!room.members.some(({ seat }) => seat === president)) throw new RoomError(409, 'president_unavailable');
  const role = scenarioPresidentSeat(scenarioId);
  const rival = room.members.find(({ seat, party }) => seat !== president && party === role.party);
  const seated = updateMember(room, president, role);
  return rival ? updateMember(seated, rival.seat, { party: freeParty(seated) }) : seated;
}

const isOnDrawnParty = (room: RoomRecord, { seat, party }: RoomMember) =>
  seat !== room.president && !!party && scenarioDrawnParties(room.scenarioId).includes(party);

/** Members on a slot the new era draws its own party over (the 1982 junta) move to a free party. */
function moveOffDrawnParties(room: RoomRecord): RoomRecord {
  return room.members.reduce(
    (next, member) =>
      isOnDrawnParty(room, member) ? updateMember(next, member.seat, { party: freeParty(next) }) : next,
    room,
  );
}

function assertFoundedFree(room: RoomRecord, member: RoomMember, founded: PlayerParty | null): void {
  if (!founded) return;
  const others = room.members.flatMap((other) => (other !== member && other.founded ? [other.founded] : []));
  if (others.some((other) => foundedPartyKey(other) === foundedPartyKey(founded)))
    throw new RoomError(409, 'party_name_taken');
  if (others.some((other) => other.color === founded.color)) throw new RoomError(409, 'color_taken');
}

function lobby(room: RoomRecord, userId: string, command: Command<'lobby'>): RoomRecord {
  requireStatus(room, 'lobby');
  const member = requireMember(room, userId);
  const [options, update] = splitLobbyCommand(command);
  if (update.party && humans(room).some((other) => other !== member && other.party === update.party))
    throw new RoomError(409, 'party_taken');
  const withOptions = setOptions(room, member, options);
  const isRecast = [update.party, update.home, update.founded].some((value) => value !== undefined);
  if (isRecast && withOptions.president === member.seat) throw new RoomError(409, 'president_seat');
  if (update.party && scenarioDrawnParties(withOptions.scenarioId).includes(update.party))
    throw new RoomError(409, 'party_unavailable');
  if (humans(withOptions).some(({ party }) => !party)) throw new RoomError(409, 'party_unavailable');
  if (update.founded !== undefined) assertFoundedFree(room, member, update.founded);
  return withBots(updateMember(withOptions, member.seat, update), botCount(withOptions));
}

/** The host must still own the scenario, and nobody may sit on a slot the era draws over. */
function assertScenario(room: RoomRecord, entitlements: readonly string[]): void {
  const { scenarioId } = room;
  if (!scenarioId) return;
  if (!canPlayScenario(scenarioId, entitlements)) throw new RoomError(403, 'scenario_locked');
  if (room.members.some((member) => isOnDrawnParty(room, member)))
    throw new RoomError(409, 'party_unavailable');
}

function start(room: RoomRecord, userId: string, command: Command<'start'>, clock: RoomClock): RoomRecord {
  requireStatus(room, 'lobby');
  if (requireMember(room, userId).seat !== room.host) throw new RoomError(403, 'not_host');
  if (room.members.length < ROOM_LIMITS.players.min) throw new RoomError(409, 'too_few_players');
  assertScenario(room, command.entitlements ?? []);
  if (room.members.some((member) => member.seat !== room.host && !member.ready))
    throw new RoomError(409, 'not_ready');
  const homes = new Set(room.members.map((member) => member.home));
  if (room.warMode && homes.size !== room.members.length) throw new RoomError(409, 'same_home');
  const seats = room.members.map(({ seat, name, home, party, founded, trade, bot }) => ({
    id: seat,
    name,
    home,
    party: party!,
    founded: founded ?? null,
    trade: trade ?? null,
    bot: !!bot,
  }));
  const match = createConquestMatch(clock.seed, {
    seats,
    turnLimit: room.turnLimit,
    warMode: !!room.warMode,
    events: !!room.events,
    ...(room.scenarioId && { scenarioId: room.scenarioId }),
    ...(room.president && { president: room.president }),
  });
  return { ...room, status: 'playing', match, deadline: clock.now + room.turnSeconds * 1000 };
}

function resolveRound(room: RoomRecord, now: number): RoomRecord {
  const plans = Object.fromEntries(room.submitted.map((seat) => [seat, room.plans[seat] ?? []]));
  const { choices, decisions, votes } = room;
  const match = resolveConquestRound(room.match!, plans, choices, decisions, votes);
  return settle({ ...room, match, plans: {}, submitted: [], choices: {}, decisions: {}, votes: {} }, now);
}

function settle(room: RoomRecord, now: number): RoomRecord {
  if (room.match!.isOver)
    return { ...room, status: 'finished', deadline: null, ranking: finalRanking(room, now) };
  return { ...room, deadline: room.deadline ?? now + room.turnSeconds * 1000 };
}

function resolveIfReady(room: RoomRecord, now: number): RoomRecord {
  return isRoundReady(room.match!, room.submitted)
    ? resolveRound({ ...room, deadline: null }, now)
    : settle(room, now);
}

function checkedPlan(
  match: ConquestMatch,
  seat: string,
  actions: ConquestMatchAction[],
  choice: EventChoice | undefined,
) {
  const error = conquestPlanError(match, seat, actions, choice);
  if (error) throw new RoomError(422, `plan:${error.error}`);
  return actions;
}

/** The seat of a member who can still change what they submit this round. */
function openSeat(room: RoomRecord, userId: string): string {
  requireStatus(room, 'playing');
  const { seat } = requireMember(room, userId);
  if (room.submitted.includes(seat)) throw new RoomError(409, 'already_submitted');
  return seat;
}

function plan(room: RoomRecord, userId: string, actions: ConquestMatchAction[] | undefined): RoomRecord {
  const seat = openSeat(room, userId);
  const planned = checkedPlan(room.match!, seat, actions ?? room.plans[seat] ?? [], room.choices?.[seat]);
  return { ...room, plans: { ...room.plans, [seat]: planned } };
}

/** Answers this round's event card; the stored plan must still hold after the answer's effects. */
function chooseEvent(room: RoomRecord, userId: string, choice: EventChoice): RoomRecord {
  const seat = openSeat(room, userId);
  const error = eventChoiceError(room.match!, seat, choice);
  if (error) throw new RoomError(422, `event:${error}`);
  checkedPlan(room.match!, seat, room.plans[seat] ?? [], choice);
  return { ...room, choices: { ...room.choices, [seat]: choice } };
}

/** Answers this round's classic presidential card; only the seat that governs the country has one. */
function choosePresidential(room: RoomRecord, userId: string, decision: PresidentialDecision): RoomRecord {
  const seat = openSeat(room, userId);
  const error = seatPresidentialError(room.match!, seat, decision);
  if (error) throw new RoomError(422, `presidential:${error}`);
  return { ...room, decisions: { ...room.decisions, [seat]: decision } };
}

/** Fills in the ballot of an election round; it can change until the turn ends. */
function vote(room: RoomRecord, userId: string, ballot: ConquestBallot): RoomRecord {
  const seat = openSeat(room, userId);
  const error = seatVoteError(room.match!, seat, ballot);
  if (error) throw new RoomError(422, `vote:${error}`);
  return { ...room, votes: { ...room.votes, [seat]: ballot } };
}

function without<T>(entries: Record<string, T> | undefined, seat: string): Record<string, T> {
  const { [seat]: _dropped, ...rest } = entries ?? {};
  return rest;
}

function endTurn(room: RoomRecord, userId: string, command: Command<'end_turn'>, now: number): RoomRecord {
  const planned = plan(room, userId, command.actions);
  const { seat } = requireMember(room, userId);
  return resolveIfReady({ ...planned, submitted: [...planned.submitted, seat] }, now);
}

/** Frees a seat, and the presidency if it held it. */
function withoutMember(room: RoomRecord, seat: string): RoomRecord {
  return {
    ...room,
    president: room.president === seat ? null : (room.president ?? null),
    members: room.members.filter((member) => member.seat !== seat),
  };
}

/** The host sends a person away before the match starts; that account cannot come back to this room. */
function remove(room: RoomRecord, userId: string, seat: string): RoomRecord {
  requireStatus(room, 'lobby');
  if (requireMember(room, userId).seat !== room.host) throw new RoomError(403, 'not_host');
  if (seat === room.host) throw new RoomError(409, 'remove_self');
  const target = humans(room).find((member) => member.seat === seat);
  if (!target) throw new RoomError(409, 'player_gone');
  const removed = [...(room.removed ?? []), target.userId].slice(-ROOM_LIMITS.removedKept);
  return withBots({ ...withoutMember(room, seat), removed }, botCount(room));
}

function leave(room: RoomRecord, userId: string, now: number): RoomRecord | null {
  const { seat } = requireMember(room, userId);
  if (room.status === 'playing') {
    const left: RoomRecord = {
      ...room,
      match: leaveConquestMatch(room.match!, seat),
      submitted: room.submitted.filter((id) => id !== seat),
      plans: without(room.plans, seat),
      choices: without(room.choices, seat),
      decisions: without(room.decisions, seat),
      votes: without(room.votes, seat),
    };
    return resolveIfReady(left, now);
  }
  const left = withoutMember(room, seat);
  const people = humans(left);
  if (!people.length) return room.ranking?.status === 'pending' ? left : null;
  const host = people.some((member) => member.seat === room.host) ? room.host : people[0]!.seat;
  return room.status === 'lobby' ? withBots({ ...left, host }, botCount(room)) : { ...left, host };
}

/** Closes the round when its timer ran out: whoever did not end the turn passes. */
export function advanceOnDeadline(room: RoomRecord, now: number): RoomRecord {
  if (room.status !== 'playing' || room.deadline === null || now < room.deadline) return room;
  return { ...resolveRound({ ...room, deadline: null }, now), updatedAt: now };
}

function mutate(room: RoomRecord, userId: string, command: RoomCommand, clock: RoomClock): RoomRecord | null {
  switch (command.type) {
    case 'join':
      return join(room, userId, command.name);
    case 'lobby':
      return lobby(room, userId, command);
    case 'start':
      return start(room, userId, command, clock);
    case 'plan':
      return plan(room, userId, command.actions);
    case 'end_turn':
      return endTurn(room, userId, command, clock.now);
    case 'event':
      return chooseEvent(room, userId, command.choice);
    case 'presidential':
      return choosePresidential(room, userId, command.decision);
    case 'vote':
      return vote(room, userId, command.ballot);
    case 'leave':
      return leave(room, userId, clock.now);
    case 'remove':
      return remove(room, userId, command.seat);
    default:
      requireMember(room, userId);
      return room;
  }
}

/** An order written for a turn that closed on the way here must not count for the next one. */
function assertSameTurn({ match }: RoomRecord, command: RoomCommand): void {
  if ('turn' in command && command.turn !== undefined && match && command.turn !== match.turn)
    throw new RoomError(409, 'turn_passed');
}

/**
 * Applies one member command to the room. The user id always comes from the verified session,
 * never from the request body. Returns null when the last person leaves the lobby.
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
  assertSameTurn(room, command);
  const next = mutate(room, userId, command, clock);
  return next && next !== room ? { ...next, updatedAt: clock.now } : next;
}
