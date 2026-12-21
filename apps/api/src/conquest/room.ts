import {
  AI_PARTIES,
  CAPITAL,
  canPlayScenario,
  conquestPlanError,
  createConquestMatch,
  eventChoiceError,
  foundedPartyKey,
  isRoundReady,
  leaveConquestMatch,
  resolveConquestRound,
  scenarioDrawnParties,
  seatPresidentialError,
} from '@republica/game-engine';
import type {
  AiPartyId,
  ConquestMatch,
  ConquestMatchAction,
  EventChoice,
  PlayerParty,
  PresidentialDecision,
} from '@republica/game-engine';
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
  const drawn = scenarioDrawnParties(room.scenarioId);
  return (
    AI_PARTIES.find(
      (party) => !drawn.includes(party) && !room.members.some((member) => member.party === party),
    ) ?? null
  );
}

function newMember(room: RoomRecord, userId: string, name: string): RoomMember {
  return {
    userId,
    seat: freeSeat(room),
    name,
    party: freeParty(room),
    founded: null,
    home: CAPITAL,
    ready: false,
  };
}

function createRoom(command: Command<'create'>, userId: string, now: number): RoomRecord {
  const room: RoomRecord = {
    code: command.code,
    host: 's1',
    maxPlayers: command.maxPlayers,
    turnSeconds: command.turnSeconds,
    turnLimit: command.turnLimit,
    warMode: false,
    events: false,
    status: 'lobby',
    members: [],
    match: null,
    plans: {},
    submitted: [],
    choices: {},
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

/**
 * Host-only room options; changing them asks everyone to confirm Ready again. The Worker has already
 * checked the host's entitlement for a scenario, and `start` checks it again.
 */
function setOptions(
  room: RoomRecord,
  member: RoomMember,
  options: Pick<Command<'lobby'>, 'warMode' | 'events' | 'scenarioId'>,
): RoomRecord {
  if (options.warMode === undefined && options.events === undefined && options.scenarioId === undefined)
    return room;
  if (member.seat !== room.host) throw new RoomError(403, 'not_host');
  const warMode = options.warMode ?? !!room.warMode;
  const events = options.events ?? !!room.events;
  const scenarioId = options.scenarioId === undefined ? (room.scenarioId ?? null) : options.scenarioId;
  if (warMode === !!room.warMode && events === !!room.events && scenarioId === (room.scenarioId ?? null))
    return room;
  const members = room.members.map((other) =>
    other.seat === room.host ? other : { ...other, ready: false },
  );
  return moveOffDrawnParties({ ...room, warMode, events, scenarioId, members });
}

/** Members on a slot the new era draws its own party over (the 1982 junta) move to a free party. */
function moveOffDrawnParties(room: RoomRecord): RoomRecord {
  const drawn = scenarioDrawnParties(room.scenarioId);
  return room.members.reduce(
    (next, member) =>
      member.party && drawn.includes(member.party)
        ? updateMember(next, member.seat, { party: freeParty(next) })
        : next,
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
  const { type: _type, warMode: _warMode, events: _events, scenarioId: _scenarioId, ...update } = command;
  if (update.party && room.members.some((other) => other !== member && other.party === update.party))
    throw new RoomError(409, 'party_taken');
  const withOptions = setOptions(room, member, command);
  if (update.party && scenarioDrawnParties(withOptions.scenarioId).includes(update.party))
    throw new RoomError(409, 'party_unavailable');
  if (update.founded !== undefined) assertFoundedFree(room, member, update.founded);
  return updateMember(withOptions, member.seat, update);
}

/** The host must still own the scenario, and nobody may sit on a slot the era draws over. */
function assertScenario(room: RoomRecord, entitlements: readonly string[]): void {
  const { scenarioId } = room;
  if (!scenarioId) return;
  if (!canPlayScenario(scenarioId, entitlements)) throw new RoomError(403, 'scenario_locked');
  const drawn = scenarioDrawnParties(scenarioId);
  if (room.members.some((member) => member.party && drawn.includes(member.party)))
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
  const seats = room.members.map(({ seat, name, home, party, founded }) => ({
    id: seat,
    name,
    home,
    party: party!,
    founded: founded ?? null,
  }));
  const match = createConquestMatch(clock.seed, {
    seats,
    turnLimit: room.turnLimit,
    warMode: !!room.warMode,
    events: !!room.events,
    ...(room.scenarioId && { scenarioId: room.scenarioId }),
  });
  return { ...room, status: 'playing', match, deadline: clock.now + room.turnSeconds * 1000 };
}

function resolveRound(room: RoomRecord, now: number): RoomRecord {
  const plans = Object.fromEntries(room.submitted.map((seat) => [seat, room.plans[seat] ?? []]));
  const match = resolveConquestRound(room.match!, plans, room.choices ?? {}, room.decisions ?? {});
  return settle({ ...room, match, plans: {}, submitted: [], choices: {}, decisions: {} }, now);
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

function plan(room: RoomRecord, userId: string, actions: ConquestMatchAction[] | undefined): RoomRecord {
  requireStatus(room, 'playing');
  const { seat } = requireMember(room, userId);
  if (room.submitted.includes(seat)) throw new RoomError(409, 'already_submitted');
  const planned = checkedPlan(room.match!, seat, actions ?? room.plans[seat] ?? [], room.choices?.[seat]);
  return { ...room, plans: { ...room.plans, [seat]: planned } };
}

/** Answers this round's event card; the stored plan must still hold after the answer's effects. */
function chooseEvent(room: RoomRecord, userId: string, choice: EventChoice): RoomRecord {
  requireStatus(room, 'playing');
  const { seat } = requireMember(room, userId);
  if (room.submitted.includes(seat)) throw new RoomError(409, 'already_submitted');
  const error = eventChoiceError(room.match!, seat, choice);
  if (error) throw new RoomError(422, `event:${error}`);
  checkedPlan(room.match!, seat, room.plans[seat] ?? [], choice);
  return { ...room, choices: { ...room.choices, [seat]: choice } };
}

/** Answers this round's classic presidential card; only the seat that governs the country has one. */
function choosePresidential(room: RoomRecord, userId: string, decision: PresidentialDecision): RoomRecord {
  requireStatus(room, 'playing');
  const { seat } = requireMember(room, userId);
  if (room.submitted.includes(seat)) throw new RoomError(409, 'already_submitted');
  const error = seatPresidentialError(room.match!, seat, decision);
  if (error) throw new RoomError(422, `presidential:${error}`);
  return { ...room, decisions: { ...room.decisions, [seat]: decision } };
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
    const { [seat]: _choice, ...choices } = room.choices ?? {};
    const { [seat]: _decision, ...decisions } = room.decisions ?? {};
    const match = leaveConquestMatch(room.match!, seat);
    const submitted = room.submitted.filter((id) => id !== seat);
    return resolveIfReady({ ...room, match, plans, choices, decisions, submitted }, now);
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
      return start(room, userId, command, clock);
    case 'plan':
      return plan(room, userId, command.actions);
    case 'end_turn':
      return endTurn(room, userId, command, clock.now);
    case 'event':
      return chooseEvent(room, userId, command.choice);
    case 'presidential':
      return choosePresidential(room, userId, command.decision);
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
