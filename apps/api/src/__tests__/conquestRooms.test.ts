import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MATCH_AFK_ROUNDS, defaultPresidentialDecision, seatPresidentialCard } from '@republica/game-engine';
import type { Auth } from '../auth.js';
import { ROOM_USER_HEADER } from '../conquest/ConquestRoom.js';
import { ROOM_CODE_LENGTH, ROOM_LIMITS, isRoomCode, newRoomCode } from '../conquest/limits.js';
import { listPublicRooms, roomListing } from '../conquest/listing.js';
import { advanceOnDeadline, applyRoomCommand } from '../conquest/room.js';
import { cleanName, parseCreateRoom, parseRoomCommand, parseSocketCommand } from '../conquest/schema.js';
import { RoomError } from '../conquest/types.js';
import type { RoomCommand, RoomRecord } from '../conquest/types.js';
import type { RoomView } from '../conquest/view.js';
import { roomView } from '../conquest/view.js';
import type { RouteContext } from '../context.js';
import type { Env } from '../env.js';
import { rememberGuest } from '../guestLinks.js';
import { errorResponse } from '../http.js';
import { conquestRooms } from '../routes/conquestRooms.js';
import { publicName } from '../username.js';
import { createTestDb } from './d1.js';
import { fakeRoomObject } from './fakeRoomObject.js';

const WEB_URL = 'https://game.test';
const CODE = 'ABCDEFGHJK';
const HOME = '50';

let now = 1_000_000;
const clock = (seed = 42) => ({ now, seed });

function run(room: RoomRecord | null, userId: string, command: RoomCommand, seed?: number): RoomRecord {
  const next = applyRoomCommand(room, userId, command, clock(seed));
  if (!next) throw new Error('room closed');
  return next;
}

function expectRoomError(action: () => unknown, code: string) {
  try {
    action();
  } catch (error) {
    expect(error).toBeInstanceOf(RoomError);
    expect((error as RoomError).code).toBe(code);
    return;
  }
  throw new Error(`Expected ${code}`);
}

function lobbyOf(...users: string[]): RoomRecord {
  let room = run(null, users[0]!, {
    type: 'create',
    code: CODE,
    name: 'Host',
    maxPlayers: 3,
    turnSeconds: 60,
    turnLimit: 8,
  });
  for (const user of users.slice(1)) room = run(room, user, { type: 'join', name: user });
  return room;
}

function startedRoom(): RoomRecord {
  let room = lobbyOf('alice', 'bob');
  room = run(room, 'bob', { type: 'lobby', ready: true, home: HOME });
  return run(room, 'alice', { type: 'start' });
}

describe('room codes and schema', () => {
  it('issues unguessable codes from a look-alike-free alphabet', () => {
    const codes = new Set(Array.from({ length: 200 }, newRoomCode));
    expect(codes.size).toBe(200);
    for (const code of codes) expect(isRoomCode(code)).toBe(true);
    expect(newRoomCode()).toHaveLength(ROOM_CODE_LENGTH);
    for (const bad of ['abcdefghjk', 'ABCDEFGHJ', 'ABCDEFGHJ0', 'ABCDEFGHJKL', 42, '../ABCDEFG'])
      expect(isRoomCode(bad)).toBe(false);
  });

  it('cleans display names', () => {
    expect(cleanName('  Rocío\u0000 ​ Benítez  ')).toBe('Rocío Benítez');
    expect(cleanName('x'.repeat(50))).toHaveLength(ROOM_LIMITS.nameLength);
    expect(cleanName('\u0007')).toBeNull();
    expect(cleanName(12)).toBeNull();
  });

  it('validates create options and lobby changes', () => {
    expect(parseCreateRoom({ name: 'Ana' })).toEqual({
      name: 'Ana',
      maxPlayers: 6,
      turnSeconds: 120,
      turnLimit: 20,
    });
    for (const body of [
      { name: 'Ana', maxPlayers: 7 },
      { name: 'Ana', maxPlayers: 1 },
      { name: 'Ana', turnSeconds: 5 },
      { name: 'Ana', turnLimit: 2.5 },
      { name: '' },
      [],
    ])
      expect(parseCreateRoom(body)).toBeNull();
    expect(parseRoomCommand('lobby', { party: 'pj', ready: true, userId: 'evil' })).toEqual({
      type: 'lobby',
      party: 'pj',
      ready: true,
    });
    expect(parseRoomCommand('lobby', {})).toBeNull();
    expect(parseRoomCommand('lobby', { party: 'player' })).toBeNull();
    expect(parseRoomCommand('lobby', { home: '99' })).toBeNull();
    expect(parseRoomCommand('plan', { actions: [{ type: 'train_troops', province: '99' }] })).toBeNull();
    expect(
      parseRoomCommand('plan', { actions: [{ type: 'found_party', name: 'X', color: '#f97316' }] }),
    ).toBeNull();
  });

  it('validates host options, founded parties and event answers', () => {
    expect(parseRoomCommand('lobby', { warMode: true, events: false })).toEqual({
      type: 'lobby',
      warMode: true,
      events: false,
    });
    expect(parseRoomCommand('lobby', { founded: { name: ' Frente  Sur ', color: '#f97316', x: 1 } })).toEqual(
      {
        type: 'lobby',
        founded: { name: 'Frente Sur', color: '#f97316' },
      },
    );
    expect(parseRoomCommand('lobby', { founded: null })).toEqual({ type: 'lobby', founded: null });
    for (const body of [
      { warMode: 'yes' },
      { events: 1 },
      { founded: { name: '<b>x</b>', color: '#f97316' } },
      { founded: { name: 'Frente Sur', color: 'red' } },
      { founded: 'Frente Sur' },
    ])
      expect(parseRoomCommand('lobby', body)).toBeNull();
    expect(parseRoomCommand('event', { choice: 1 })).toEqual({ type: 'event', choice: 1 });
    expect(parseRoomCommand('event', { choice: 2 })).toBeNull();
    expect(parseSocketCommand('{"type":"event","choice":0}')).toEqual({ type: 'event', choice: 0 });
  });

  it('accepts only in-game commands over the socket', () => {
    expect(parseSocketCommand('{"type":"end_turn"}')).toEqual({ type: 'end_turn' });
    expect(parseSocketCommand(JSON.stringify({ type: 'plan', actions: [{ type: 'fundraise' }] }))).toEqual({
      type: 'plan',
      actions: [{ type: 'fundraise' }],
    });
    for (const raw of ['{"type":"start"}', '{"type":"leave"}', '{"type":"join","name":"x"}', 'nope', '[]'])
      expect(parseSocketCommand(raw)).toBeNull();
  });
});

describe('room lobby', () => {
  it('seats joiners with free parties and caps the room', () => {
    const room = lobbyOf('alice', 'bob', 'carol');
    expect(room.members.map((member) => [member.seat, member.party])).toEqual([
      ['s1', 'libertarios'],
      ['s2', 'pj'],
      ['s3', 'ucr'],
    ]);
    expect(run(room, 'bob', { type: 'join', name: 'again' })).toBe(room);
    expectRoomError(() => run(room, 'dave', { type: 'join', name: 'Dave' }), 'room_full');
    expectRoomError(() => applyRoomCommand(null, 'x', { type: 'get' }, clock()), 'room_not_found');
    expectRoomError(
      () =>
        run(room, 'x', {
          type: 'create',
          code: CODE,
          name: 'x',
          maxPlayers: 2,
          turnSeconds: 60,
          turnLimit: 8,
        }),
      'room_exists',
    );
  });

  it('keeps parties unique and only lets the host start once everyone is ready', () => {
    let room = lobbyOf('alice', 'bob');
    expectRoomError(() => run(room, 'bob', { type: 'lobby', party: 'libertarios' }), 'party_taken');
    expectRoomError(() => run(room, 'mallory', { type: 'lobby', ready: true }), 'not_member');
    expectRoomError(() => run(room, 'bob', { type: 'start' }), 'not_host');
    expectRoomError(() => run(room, 'alice', { type: 'start' }), 'not_ready');
    expectRoomError(() => run(lobbyOf('alice'), 'alice', { type: 'start' }), 'too_few_players');
    room = run(room, 'bob', { type: 'lobby', ready: true, party: 'pro', home: HOME });
    room = run(room, 'alice', { type: 'start' }, 7);
    expect(room.status).toBe('playing');
    expect(room.deadline).toBe(now + 60_000);
    expect(room.match!.seats.map((seat) => seat.career.party)).toEqual(['libertarios', 'pro']);
    expectRoomError(() => run(room, 'carol', { type: 'join', name: 'Carol' }), 'game_started');
  });

  it('hands the host over when the host leaves and closes an empty lobby', () => {
    const room = run(lobbyOf('alice', 'bob'), 'alice', { type: 'leave' });
    expect(room.host).toBe('s2');
    expect(applyRoomCommand(room, 'bob', { type: 'leave' }, clock())).toBeNull();
  });
});

describe('room turns', () => {
  it('rejects invalid plans with the engine reason', () => {
    const room = startedRoom();
    expectRoomError(
      () => run(room, 'alice', { type: 'plan', actions: [{ type: 'campaign', province: '02' }] }),
      'plan:needs_candidacy',
    );
    expectRoomError(
      () => run(room, 'bob', { type: 'plan', actions: [{ type: 'alliance', party: 'libertarios' }] }),
      'plan:party_taken',
    );
  });

  it('waits for every active seat, then resolves the round once', () => {
    let room = startedRoom();
    room = run(room, 'alice', { type: 'plan', actions: [{ type: 'fundraise' }] });
    room = run(room, 'alice', { type: 'end_turn' });
    expect(room.match!.turn).toBe(1);
    expect(room.submitted).toEqual(['s1']);
    expectRoomError(() => run(room, 'alice', { type: 'end_turn' }), 'already_submitted');
    now += 5_000;
    room = run(room, 'bob', { type: 'end_turn', actions: [{ type: 'militate', province: HOME }] });
    expect(room.match!.turn).toBe(2);
    expect(room.submitted).toEqual([]);
    expect(room.plans).toEqual({});
    expect(room.deadline).toBe(now + 60_000);
    expect(room.match!.seats[0]!.career.funds).toBeGreaterThan(40);
  });

  it('auto-passes seats that miss the timer', () => {
    let room = run(startedRoom(), 'alice', { type: 'end_turn', actions: [{ type: 'fundraise' }] });
    expect(advanceOnDeadline(room, room.deadline! - 1)).toBe(room);
    room = advanceOnDeadline(room, room.deadline!);
    expect(room.match!.turn).toBe(2);
    expect(room.match!.seats[1]!.idleRounds).toBe(1);
  });

  it('lets a player leave mid-game without blocking the round', () => {
    let room = run(startedRoom(), 'alice', { type: 'end_turn' });
    room = run(room, 'bob', { type: 'leave' });
    expect(room.match!.seats[1]).toMatchObject({ left: true, bot: true });
    expect(room.match!.turn).toBe(2);
    expect(room.members).toHaveLength(2);
    expectRoomError(() => run(room, 'bob', { type: 'plan', actions: [] }), 'plan:seat_inactive');
  });

  it('hands a seat that misses the timer too often to the AI until its player plans again', () => {
    let room = startedRoom();
    for (let round = 0; round < MATCH_AFK_ROUNDS; round++) {
      room = run(room, 'alice', { type: 'end_turn' });
      room = advanceOnDeadline(room, room.deadline!);
    }
    expect(room.match!.seats[1]).toMatchObject({ ai: true, left: false });
    room = run(room, 'alice', { type: 'end_turn' });
    expect(room.submitted).toEqual([]);
    room = run(room, 'bob', { type: 'end_turn' });
    room = run(room, 'alice', { type: 'end_turn' });
    expect(room.match!.seats[1]).toMatchObject({ ai: false, idleRounds: 0 });
  });

  it('finishes at the turn limit', () => {
    let room = startedRoom();
    while (room.status === 'playing') room = advanceOnDeadline(room, room.deadline!);
    expect(room.status).toBe('finished');
    expect(room.deadline).toBeNull();
    expect(room.match!.isOver).toBe(true);
  });
});

describe('roomView', () => {
  it('hides user ids, the seed and other seats’ plans', () => {
    let room = startedRoom();
    room = run(room, 'alice', { type: 'plan', actions: [{ type: 'fundraise' }] });
    room = run(room, 'bob', { type: 'plan', actions: [{ type: 'hire_security' }] });
    const view = roomView(room, 'bob', new Set(['alice']), now);
    const raw = JSON.stringify(view);
    expect(raw).not.toContain('alice');
    expect(view.match!.seed).toBe(0);
    expect(view.plan).toEqual([{ type: 'hire_security' }]);
    expect(view.you).toBe('s2');
    expect(view.members.map((member) => member.online)).toEqual([true, false]);
  });
});

const FOUNDED = { name: 'Frente Sur', color: '#f97316' };

function warRoom(options: { events?: boolean } = {}): RoomRecord {
  let room = lobbyOf('alice', 'bob');
  room = run(room, 'alice', { type: 'lobby', warMode: true, events: options.events ?? false, home: '70' });
  room = run(room, 'bob', { type: 'lobby', ready: true, home: HOME });
  return run(room, 'alice', { type: 'start' });
}

describe('war, events and founded parties online', () => {
  it('deals event cards unless the host turns them off', () => {
    const room = lobbyOf('alice');
    expect(room.events).toBe(true);
    expect(run(room, 'alice', { type: 'lobby', events: false }).events).toBe(false);
  });

  it('lets only the host set options and asks everyone to ready up again', () => {
    let room = run(lobbyOf('alice', 'bob'), 'bob', { type: 'lobby', ready: true });
    expectRoomError(() => run(room, 'bob', { type: 'lobby', warMode: true }), 'not_host');
    room = run(room, 'alice', { type: 'lobby', warMode: true, events: true });
    expect(room).toMatchObject({ warMode: true, events: true });
    expect(room.members[1]!.ready).toBe(false);
    expect(run(room, 'alice', { type: 'lobby', warMode: true })).toEqual(room);
  });

  it('needs different homes for war and starts every army at home', () => {
    let room = run(lobbyOf('alice', 'bob'), 'alice', { type: 'lobby', warMode: true });
    room = run(room, 'bob', { type: 'lobby', ready: true });
    expectRoomError(() => run(room, 'alice', { type: 'start' }), 'same_home');
    const started = warRoom();
    expect(started.match!.war).toEqual({ holders: { '70': 's1', [HOME]: 's2' } });
  });

  it('keeps founded party names and colours unique and plays them', () => {
    let room = run(lobbyOf('alice', 'bob'), 'alice', { type: 'lobby', founded: FOUNDED });
    expectRoomError(
      () => run(room, 'bob', { type: 'lobby', founded: { name: 'frente  sur', color: '#14b8a6' } }),
      'party_name_taken',
    );
    expectRoomError(
      () => run(room, 'bob', { type: 'lobby', founded: { ...FOUNDED, name: 'Otro' } }),
      'color_taken',
    );
    room = run(room, 'bob', { type: 'lobby', founded: { name: 'Otro', color: '#14b8a6' }, ready: true });
    room = run(room, 'alice', { type: 'start' });
    expect(room.match!.seats.map((seat) => seat.founded?.name)).toEqual(['Frente Sur', 'Otro']);
    expect(roomView(room, 'bob', new Set(), now).members[0]!.founded).toEqual(FOUNDED);
  });

  it('runs war orders through the plan and resolves them in the round', () => {
    let room = warRoom();
    room = run(room, 'alice', { type: 'end_turn', actions: [{ type: 'train_troops', province: '70' }] });
    expectRoomError(
      () => run(room, 'bob', { type: 'plan', actions: [{ type: 'train_troops', province: '70' }] }),
      'plan:not_commanded',
    );
    const troops = room.match!.provinces['70']!.troops;
    room = run(room, 'bob', { type: 'end_turn', actions: [{ type: 'develop_supplies' }] });
    expect(room.match!.provinces['70']!.troops).toBe(troops + 3);
    expect(room.match!.seats[1]!.career.supplies).toBe(20);
  });

  it('takes event answers until the turn is sent, hides other cards and defaults missing answers', () => {
    let room = warRoom({ events: true });
    room = advanceOnDeadline(room, room.deadline!);
    expect(room.match!.seats.every((seat) => seat.event)).toBe(true);
    const bobView = roomView(room, 'bob', new Set(), now);
    expect(bobView.match!.seats[0]!.event).toBeNull();
    expect(bobView.match!.seats[1]!.event).toEqual(room.match!.seats[1]!.event);
    room = run(room, 'alice', { type: 'event', choice: 1 });
    expect(roomView(room, 'alice', new Set(), now).choice).toBe(1);
    expect(roomView(room, 'bob', new Set(), now).choice).toBeNull();
    room = run(room, 'alice', { type: 'end_turn' });
    expectRoomError(() => run(room, 'alice', { type: 'event', choice: 0 }), 'already_submitted');
    room = run(room, 'bob', { type: 'end_turn' });
    expect(room.choices).toEqual({});
    const answers = room.match!.log.filter((entry) => entry.kind === 'event');
    expect(answers.map((entry) => entry.kind === 'event' && entry.seat)).toEqual(['s1', 's2']);
  });

  it('refuses event answers without a card', () => {
    const room = warRoom();
    expectRoomError(() => run(room, 'alice', { type: 'event', choice: 0 }), 'event:no_event');
    expectRoomError(() => run(lobbyOf('alice', 'bob'), 'alice', { type: 'event', choice: 0 }), 'not_playing');
  });
});

/** Started room where alice (s1) already governs the country and holds a classic card. */
function presidentRoom(): RoomRecord {
  const room = startedRoom();
  const seats = room.match!.seats.map((seat) =>
    seat.id === 's1' ? { ...seat, career: { ...seat.career, office: 'presidente' as const } } : seat,
  );
  return advanceOnDeadline({ ...room, match: { ...room.match!, seats } }, room.deadline!);
}

describe('bots in the lobby', () => {
  const withBots = (room: RoomRecord, bots: number) => run(room, 'alice', { type: 'lobby', bots });
  const botsOf = (room: RoomRecord) => room.members.filter((member) => member.bot);

  it('parses only whole, bounded bot counts', () => {
    expect(parseRoomCommand('lobby', { bots: 2 })).toEqual({ type: 'lobby', bots: 2 });
    expect(parseRoomCommand('lobby', { bots: 0 })).toEqual({ type: 'lobby', bots: 0 });
    for (const bots of [-1, 6, 1.5, '2', null, true]) expect(parseRoomCommand('lobby', { bots })).toBeNull();
  });

  it('lets only the host add or remove them and asks everyone to ready up again', () => {
    const room = run(lobbyOf('alice', 'bob'), 'bob', { type: 'lobby', ready: true });
    expectRoomError(() => run(room, 'bob', { type: 'lobby', bots: 1 }), 'not_host');
    expectRoomError(() => run(room, 'mallory', { type: 'lobby', bots: 1 }), 'not_member');
    const filled = withBots(room, 1);
    expect(filled.members.map(({ bot, ready }) => [!!bot, ready])).toEqual([
      [false, false],
      [false, false],
      [true, true],
    ]);
    expectRoomError(() => run(filled, 'bob', { type: 'lobby', bots: 0 }), 'not_host');
    expectRoomError(() => withBots(filled, 2), 'room_full');
    expect(withBots(filled, 0).members).toHaveLength(2);
  });

  it('starts with one person and bots, with their own party and home even at war', () => {
    let room = withBots(lobbyOf('alice'), 2);
    room = run(room, 'alice', { type: 'lobby', warMode: true, home: '06' });
    expect(new Set(room.members.map((member) => member.home)).size).toBe(3);
    expect(new Set(room.members.map((member) => member.party)).size).toBe(3);
    room = run(room, 'alice', { type: 'start' });
    expect(room.match!.seats.map((seat) => !!seat.bot)).toEqual([false, true, true]);
    room = run(room, 'alice', { type: 'end_turn' });
    expect(room.match!.turn).toBe(2);
    while (room.status === 'playing') room = run(room, 'alice', { type: 'end_turn' });
    expect(room.match!.turn).toBe(room.turnLimit);
  });

  it('gives way to people: their seat, their party and their home', () => {
    let room = withBots(lobbyOf('alice'), 2);
    const [first] = botsOf(room);
    room = run(room, 'alice', { type: 'lobby', party: first!.party!, home: first!.home });
    expect(botsOf(room)).toHaveLength(2);
    expect(botsOf(room).some(({ party, home }) => party === first!.party || home === first!.home)).toBe(
      false,
    );
    room = run(room, 'bob', { type: 'join', name: 'Bob' });
    expect(room.members.map((member) => !!member.bot)).toEqual([false, false, true]);
  });

  it('never acts for a user, inherits the room or keeps it open', () => {
    const room = withBots(lobbyOf('alice', 'bob'), 1);
    for (const user of ['', 'Bot 1', 's3'])
      expectRoomError(() => run(room, user, { type: 'get' }), 'not_member');
    const left = run(room, 'alice', { type: 'leave' });
    expect(left.members.find((member) => member.seat === left.host)!.userId).toBe('bob');
    expect(applyRoomCommand(left, 'bob', { type: 'leave' }, clock())).toBeNull();
  });

  it('fits the parties an era leaves free', () => {
    let room = run(null, 'alice', {
      type: 'create',
      code: CODE,
      name: 'Host',
      maxPlayers: 6,
      turnSeconds: 60,
      turnLimit: 8,
    });
    room = withBots(room, 5);
    room = run(room, 'alice', { type: 'lobby', scenarioId: 'malvinas_1982' });
    expect(room.members.every((member) => member.party)).toBe(true);
    expect(botsOf(room)).toHaveLength(4);
  });

  it('shows everyone who is a bot, never its style, cards or the seed', () => {
    let room = run(withBots(lobbyOf('alice'), 2), 'alice', { type: 'lobby', warMode: true, events: true });
    room = run(run(room, 'alice', { type: 'start' }), 'alice', { type: 'end_turn' });
    const view = roomView(room, 'alice', new Set(['alice']), now);
    expect(view.members.map(({ bot, online }) => [bot, online])).toEqual([
      [false, true],
      [true, true],
      [true, true],
    ]);
    expect(room.match!.seats[1]!.event).toBeTruthy();
    expect(view.match!.seats.slice(1).every((seat) => !seat.event && !seat.presidency)).toBe(true);
    expect(view.match!.seed).toBe(0);
    expect(JSON.stringify(view)).not.toMatch(/aggressive|politician|builder|userId/);
  });
});

describe('rooms stored before bots and crisis wars', () => {
  it('keep playing, with peace until the end', () => {
    let room = startedRoom();
    const { warOnCrisis: _crisis, economy: _economy, ...match } = room.match!;
    const seats = match.seats.map(({ bot: _bot, ...seat }) => seat);
    const members = room.members.map(({ bot: _bot, ...member }) => member);
    room = structuredClone({ ...room, members, match: { ...match, seats } });
    expect(roomView(room, 'alice', new Set(), now).members[0]!.bot).toBe(false);
    while (room.status === 'playing') room = advanceOnDeadline(room, room.deadline!);
    expect(room.match).toMatchObject({ isOver: true, war: null });
    expect(room.match!.economy).toBeUndefined();
  });
});

describe('presidency online', () => {
  it('validates presidential answers and only lets the president give one', () => {
    expect(parseRoomCommand('presidential', { decision: { choice: 1 } })).toEqual({
      type: 'presidential',
      decision: { choice: 1 },
    });
    expect(parseRoomCommand('presidential', { decision: { congress: 'veto' } })).toBeNull();
    expect(parseRoomCommand('presidential', { choice: 1 })).toBeNull();
    for (const soloTool of [
      { congress: 'decree' },
      { congress: 'vote', consulta: true },
      { congress: 'vote', bought: ['paz'] },
    ])
      expect(parseRoomCommand('presidential', { decision: soloTool })).toBeNull();
    expect(
      parseSocketCommand(JSON.stringify({ type: 'presidential', decision: { congress: 'vote' } })),
    ).toEqual({
      type: 'presidential',
      decision: { congress: 'vote' },
    });
    let room = presidentRoom();
    const card = seatPresidentialCard(room.match!, 's1')!;
    expectRoomError(
      () => run(room, 'bob', { type: 'presidential', decision: { choice: 0 } }),
      'presidential:no_presidency',
    );
    const wrong = card.isLaw ? { choice: 0 } : { congress: 'vote' as const };
    expectRoomError(
      () => run(room, 'alice', { type: 'presidential', decision: wrong }),
      'presidential:bad_decision',
    );
    expectRoomError(
      () => run(lobbyOf('alice', 'bob'), 'alice', { type: 'presidential', decision: wrong }),
      'not_playing',
    );
    room = run(room, 'alice', { type: 'presidential', decision: defaultPresidentialDecision(card) });
    expect(room.decisions).toEqual({ s1: defaultPresidentialDecision(card) });
    room = run(room, 'alice', { type: 'end_turn' });
    expectRoomError(
      () => run(room, 'alice', { type: 'presidential', decision: defaultPresidentialDecision(card) }),
      'already_submitted',
    );
  });

  it('keeps the national government private to the president and resolves it with the round', () => {
    let room = presidentRoom();
    const presidency = room.match!.seats[0]!.presidency!;
    const own = roomView(room, 'alice', new Set(), now);
    const rival = roomView(room, 'bob', new Set(), now);
    expect(own.presidentialCard?.id).toBe(presidency.cardId);
    expect(own.match!.seats[0]!.presidency!.game.seed).toBe(0);
    expect(own.match!.seats[0]!.presidency!.game.id).toBe('');
    expect(rival.presidentialCard).toBeNull();
    expect(rival.match!.seats[0]!.presidency).toBeNull();
    expect(rival.nations.s1).toEqual({
      approval: Math.round(presidency.game.political.popularity),
      inflation: Math.round(presidency.game.economic.inflation),
      since: presidency.since,
    });
    expect(JSON.stringify(rival)).not.toContain(presidency.game.id);
    const turn = presidency.game.turn;
    room = run(room, 'alice', { type: 'end_turn' });
    room = run(room, 'bob', { type: 'end_turn' });
    expect(room.decisions).toEqual({});
    expect(room.match!.seats[0]!.presidency!.game.turn).toBe(turn + 1);
  });

  it('answers for a president who left the room', () => {
    let room = presidentRoom();
    const turn = room.match!.seats[0]!.presidency!.game.turn;
    room = run(room, 'alice', { type: 'leave' });
    room = run(room, 'bob', { type: 'end_turn' });
    expect(room.match!.seats[0]!.bot).toBe(true);
    expect(roomView(room, 'alice', new Set(), now).match!.seats[0]!.presidency).toBeNull();
    expect(room.match!.seats[0]!.presidency!.game.turn).toBe(turn + 1);
  });
});

describe('scenario starts online', () => {
  it('parses known scenarios only and never takes entitlements from the body', () => {
    expect(parseRoomCommand('lobby', { scenarioId: 'convertibilidad' })).toEqual({
      type: 'lobby',
      scenarioId: 'convertibilidad',
    });
    expect(parseRoomCommand('lobby', { scenarioId: null })).toEqual({ type: 'lobby', scenarioId: null });
    expect(parseRoomCommand('lobby', { scenarioId: 'atlantida_3000' })).toBeNull();
    expect(parseRoomCommand('start', { entitlements: ['full_access'] })).toEqual({ type: 'start' });
  });

  it('lets only the host pick and starts only with the host entitlement', () => {
    let room = run(lobbyOf('alice', 'bob'), 'bob', { type: 'lobby', ready: true, home: HOME });
    expectRoomError(() => run(room, 'bob', { type: 'lobby', scenarioId: 'convertibilidad' }), 'not_host');
    room = run(room, 'alice', { type: 'lobby', scenarioId: 'convertibilidad' });
    expect(room.scenarioId).toBe('convertibilidad');
    expect(room.members[1]!.ready).toBe(false);
    room = run(room, 'bob', { type: 'lobby', ready: true });
    expectRoomError(() => run(room, 'alice', { type: 'start' }), 'scenario_locked');
    expectRoomError(
      () => run(room, 'alice', { type: 'start', entitlements: ['remove_ads'] }),
      'scenario_locked',
    );
    const started = run(room, 'alice', { type: 'start', entitlements: ['mode_historical'] });
    expect(started.match!.scenarioId).toBe('convertibilidad');
    expect(started.match!.seats.every((seat) => seat.career.office === 'civilian')).toBe(true);
    expect(roomView(started, 'bob', new Set(), now).scenarioId).toBe('convertibilidad');
  });

  it('keeps players off the slot an era draws its own party over', () => {
    let room = lobbyOf('alice', 'bob');
    expect(room.members[0]!.party).toBe('libertarios');
    room = run(room, 'alice', { type: 'lobby', scenarioId: 'malvinas_1982' });
    const parties = room.members.map((member) => member.party);
    expect(parties).not.toContain('libertarios');
    expect(new Set(parties).size).toBe(parties.length);
    expectRoomError(() => run(room, 'bob', { type: 'lobby', party: 'libertarios' }), 'party_unavailable');
    const joined = run(room, 'carol', { type: 'join', name: 'carol' });
    expect(joined.members.at(-1)!.party).not.toBe('libertarios');
    const forced = {
      ...room,
      members: room.members.map((m, i) =>
        i ? { ...m, ready: true } : { ...m, party: 'libertarios' as const },
      ),
    };
    expectRoomError(
      () => run(forced, 'alice', { type: 'start', entitlements: ['full_access'] }),
      'party_unavailable',
    );
    room = run(room, 'bob', { type: 'lobby', ready: true, home: HOME });
    expect(run(room, 'alice', { type: 'start', entitlements: ['full_access'] }).match!.scenarioId).toBe(
      'malvinas_1982',
    );
  });
});

describe('turns that close on time', () => {
  it('give the next turn its whole time', () => {
    const room = startedRoom();
    const late = room.deadline! + 5_000;
    const next = advanceOnDeadline(room, late);
    expect(next.match!.turn).toBe(room.match!.turn + 1);
    expect(next.deadline).toBe(late + room.turnSeconds * 1000);
  });

  it('refuse an order written for the turn that just closed', () => {
    const room = startedRoom();
    const { turn } = room.match!;
    const next = advanceOnDeadline(room, room.deadline!);
    const lateOrders: RoomCommand[] = [
      { type: 'end_turn', turn },
      { type: 'plan', actions: [], turn },
    ];
    for (const command of lateOrders) expectRoomError(() => run(next, 'alice', command), 'turn_passed');
    expect(run(next, 'alice', { type: 'end_turn', turn: turn + 1 }).submitted).toEqual(['s1']);
    expect(run(next, 'alice', { type: 'end_turn' }).submitted).toEqual(['s1']);
  });

  it('read the turn from the order, if it has one', () => {
    expect(parseRoomCommand('plan', { actions: [], turn: 3 })).toEqual({
      type: 'plan',
      actions: [],
      turn: 3,
    });
    expect(parseRoomCommand('end_turn', {})).toEqual({ type: 'end_turn' });
    expect(parseRoomCommand('end_turn', { turn: '3' })).toBeNull();
  });
});

describe('an era with fewer parties than people', () => {
  it('is refused in the lobby instead of failing at the start', () => {
    const users = ['alice', 'bob', 'carla', 'dario', 'elena', 'fede'];
    let room = run(null, 'alice', {
      type: 'create',
      code: CODE,
      name: 'Host',
      maxPlayers: 6,
      turnSeconds: 60,
      turnLimit: 8,
    });
    for (const user of users.slice(1)) room = run(room, user, { type: 'join', name: user });
    expect(room.members.every(({ party }) => party)).toBe(true);
    expectRoomError(
      () => run(room, 'alice', { type: 'lobby', scenarioId: 'malvinas_1982' }),
      'party_unavailable',
    );
  });
});

describe('the historical president in a room', () => {
  const era = (scenarioId: 'convertibilidad' | 'malvinas_1982' = 'convertibilidad') =>
    run(lobbyOf('alice', 'bob'), 'alice', { type: 'lobby', scenarioId });

  it('parses a seat or nobody', () => {
    for (const president of ['s2', null])
      expect(parseRoomCommand('lobby', { president })).toEqual({ type: 'lobby', president });
    for (const president of ['bob', 's', 's1234', 1, {}])
      expect(parseRoomCommand('lobby', { president })).toBeNull();
  });

  it('is nobody until the host gives the role to a person in an era', () => {
    const room = era();
    expect(roomView(room, 'alice', new Set(), now).president).toBeNull();
    const pick = (user: string, president: string, from = room) =>
      run(from, user, { type: 'lobby', president });
    expectRoomError(() => pick('bob', 's2'), 'not_host');
    expectRoomError(() => pick('alice', 's9'), 'president_unavailable');
    expectRoomError(() => pick('alice', 's1', lobbyOf('alice')), 'president_needs_scenario');
    const withBot = run(room, 'alice', { type: 'lobby', bots: 1 });
    expectRoomError(() => pick('alice', 's3', withBot), 'president_unavailable');
  });

  it('casts the player, moves over whoever led that party and asks for Ready again', () => {
    let room = run(era(), 'bob', { type: 'lobby', ready: true, home: HOME, party: 'izquierda' });
    room = run(room, 'alice', { type: 'lobby', party: 'pj' });
    room = run(room, 'alice', { type: 'lobby', president: 's2' });
    const [alice, bob] = room.members;
    expect(bob).toMatchObject({ party: 'pj', home: '02', founded: null, ready: false });
    expect(alice!.party).not.toBe('pj');
    expectRoomError(() => run(room, 'bob', { type: 'lobby', party: 'ucr' }), 'president_seat');
    expectRoomError(() => run(room, 'bob', { type: 'lobby', home: HOME }), 'president_seat');
    expectRoomError(() => run(room, 'alice', { type: 'lobby', party: 'pj' }), 'party_taken');
    room = run(room, 'bob', { type: 'lobby', ready: true, trade: 'teacher' });
    const started = run(room, 'alice', { type: 'start', entitlements: ['full_access'] });
    expect(started.match!.seats.map((seat) => seat.career.office)).toEqual(['civilian', 'presidente']);
    expect(roomView(started, 'bob', new Set(), now).presidentialCard).not.toBeNull();
    expect(roomView(started, 'alice', new Set(), now).presidentialCard).toBeNull();
  });

  it('needs the host entitlement on start, like the era itself', () => {
    let room = run(era(), 'alice', { type: 'lobby', president: 's1' });
    room = run(room, 'bob', { type: 'lobby', ready: true });
    expectRoomError(() => run(room, 'alice', { type: 'start' }), 'scenario_locked');
  });

  it('leads the party an era draws for the government, and only that seat does', () => {
    let room = run(era('malvinas_1982'), 'alice', { type: 'lobby', president: 's1' });
    expect(room.members[0]!.party).toBe('libertarios');
    room = run(room, 'alice', { type: 'lobby', events: false });
    expect(room.members[0]!.party).toBe('libertarios');
    room = run(room, 'bob', { type: 'lobby', ready: true });
    expect(run(room, 'alice', { type: 'start', entitlements: ['full_access'] }).status).toBe('playing');
    const dropped = run(room, 'alice', { type: 'lobby', president: null });
    expect(dropped.members[0]!.party).not.toBe('libertarios');
  });

  it('falls vacant when the era changes or the player leaves', () => {
    const room = run(era(), 'alice', { type: 'lobby', president: 's2' });
    expect(run(room, 'alice', { type: 'lobby', scenarioId: 'corralito_2001' }).president).toBeNull();
    expect(run(room, 'alice', { type: 'lobby', warMode: true }).president).toBe('s2');
    expect(run(room, 'bob', { type: 'leave' }).president).toBeNull();
  });
});

describe('ConquestRoom durable object', () => {
  beforeEach(() => {
    vi.stubGlobal('WebSocketRequestResponsePair', class {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  async function startedObject(env?: Env) {
    const object = fakeRoomObject(env);
    await object.command('alice', {
      type: 'create',
      code: CODE,
      name: 'Alice',
      maxPlayers: 4,
      turnSeconds: 60,
      turnLimit: 8,
    });
    await object.command('bob', { type: 'join', name: 'Bob' });
    await object.command('bob', { type: 'lobby', ready: true });
    const alice = object.attach('alice');
    const bob = object.attach('bob');
    await object.command('alice', { type: 'start' });
    return { ...object, alice, bob };
  }

  it('closes the socket of whoever signed out since they connected', async () => {
    vi.useFakeTimers();
    const db = createTestDb();
    const now = new Date();
    const later = new Date(now.getTime() + 3_600_000).toISOString();
    await db
      .prepare(
        `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt) values ('alice', 'a', 'a@x', 0, ?1, ?1)`,
      )
      .bind(now.toISOString())
      .run();
    await db
      .prepare(
        `insert into "session" (id, expiresAt, token, createdAt, updatedAt, userId) values ('session-1', ?2, 't', ?1, ?1, 'alice')`,
      )
      .bind(now.toISOString(), later)
      .run();
    const { alice, message } = await startedObject({ DB: db } as Env);
    vi.advanceTimersByTime(ROOM_LIMITS.messageWindowMs);
    await message(alice, { type: 'get' });
    expect(alice.closed).toBeNull();

    await db.prepare('delete from "session"').run();
    vi.advanceTimersByTime(ROOM_LIMITS.messageWindowMs);
    await message(alice, { type: 'get' });
    expect(alice.closed).toEqual({ code: 1008, reason: 'signed_out' });
  });

  it('gives the seat of a guest to the account they signed in with, and to nobody else', async () => {
    const db = createTestDb();
    for (const id of ['ana', 'mallory'])
      await db
        .prepare(
          `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt) values (?1, 'x', ?1, 0, '', '')`,
        )
        .bind(id)
        .run();
    const object = await startedObject({ DB: db } as Env);
    const before = (await object.command('bob', { type: 'get' })).body;
    await rememberGuest(db, 'bob', 'ana');

    expect((await object.command('mallory', { type: 'get' })).status).toBe(403);
    const after = await object.command('ana', { type: 'get' });
    expect(after.status).toBe(200);
    expect(after.body.you).toBe(before.you);
    expect((await object.command('ana', { type: 'plan', actions: [{ type: 'fundraise' }] })).status).toBe(
      200,
    );
    expect((await object.command('bob', { type: 'get' })).status).toBe(403);
    expect(object.bob.closed).toEqual({ code: 1000, reason: 'not_member' });
  });

  it('stores the room, answers members only and schedules the lobby cleanup', async () => {
    const object = fakeRoomObject();
    const created = await object.command('alice', {
      type: 'create',
      code: CODE,
      name: 'Alice',
      maxPlayers: 2,
      turnSeconds: 60,
      turnLimit: 8,
    });
    expect(created.status).toBe(200);
    expect(created.body.code).toBe(CODE);
    expect(object.alarm()).toBeGreaterThan(Date.now());
    expect((await object.command('mallory', { type: 'get' })).status).toBe(403);
    expect(
      (
        await object.command('alice', {
          type: 'create',
          code: CODE,
          name: 'x',
          maxPlayers: 2,
          turnSeconds: 60,
          turnLimit: 8,
        })
      ).status,
    ).toBe(409);
  });

  it('pushes every member their own view and sets the turn alarm', async () => {
    const { alice, bob, alarm } = await startedObject();
    expect(alice.lastRoom().you).toBe('s1');
    expect(bob.lastRoom().you).toBe('s2');
    expect(bob.lastRoom().status).toBe('playing');
    expect(alarm()).toBe(bob.lastRoom().deadline);
  });

  it('runs plans and end of turn over the socket and resolves the round', async () => {
    const { alice, bob, message } = await startedObject();
    await message(alice, { type: 'plan', actions: [{ type: 'fundraise' }] });
    expect(alice.lastRoom().plan).toEqual([{ type: 'fundraise' }]);
    expect(bob.lastRoom().plan).toEqual([]);
    await message(alice, { type: 'end_turn' });
    expect(bob.lastRoom().members[0]!.submitted).toBe(true);
    await message(bob, { type: 'end_turn', actions: [] });
    expect(alice.lastRoom().match!.turn).toBe(2);
    await message(bob, { type: 'plan', actions: [{ type: 'campaign', province: '02' }] });
    expect(bob.sent.at(-1)).toEqual({ type: 'error', error: 'plan:needs_candidacy' });
    await message(bob, { type: 'start' });
    expect(bob.sent.at(-1)).toEqual({ type: 'error', error: 'bad_message' });
  });

  it('loads a room stored by the previous version and plays its round', async () => {
    const { store, command } = await startedObject();
    const [[key, stored]] = [...store] as [[string, RoomRecord]];
    const { politics: _politics, ...match } = stored.match!;
    const seats = match.seats.map(({ life: _life, politics: _own, ...seat }) => seat);
    store.set(key, { ...stored, match: { ...match, seats } });
    const seen = await command('alice', { type: 'get' });
    expect(seen.status).toBe(200);
    expect(seen.body.match!.politics).toBeDefined();
    await command('alice', { type: 'end_turn' });
    expect((await command('bob', { type: 'end_turn' })).body.match!.turn).toBe(2);
  });

  it('closes oversized messages and throttles floods', async () => {
    const { alice, bob, message } = await startedObject();
    await message(alice, 'x'.repeat(ROOM_LIMITS.messageBytes + 1));
    expect(alice.closed?.reason).toBe('message_too_large');
    for (let i = 0; i < ROOM_LIMITS.messagesPerWindow + 1; i++) await message(bob, { type: 'get' });
    expect(bob.sent.at(-1)).toEqual({ type: 'error', error: 'rate_limited' });
    for (let i = 0; i < ROOM_LIMITS.messagesPerWindow * 2; i++) await message(bob, { type: 'get' });
    expect(bob.closed?.reason).toBe('rate_limited');
  });

  it('refuses sockets for strangers and missing rooms before upgrading', async () => {
    const object = fakeRoomObject();
    const socket = (user: string) =>
      object.room.fetch(
        new Request('https://conquest-room/ws', {
          headers: { Upgrade: 'websocket', [ROOM_USER_HEADER]: user },
        }),
      );
    expect((await socket('alice')).status).toBe(404);
    await object.command('alice', {
      type: 'create',
      code: CODE,
      name: 'Alice',
      maxPlayers: 2,
      turnSeconds: 60,
      turnLimit: 8,
    });
    expect((await socket('mallory')).status).toBe(403);
  });

  it('auto-passes on the turn alarm and deletes stale lobbies', async () => {
    vi.useFakeTimers();
    const { room, alice } = await startedObject();
    vi.setSystemTime(alice.lastRoom().deadline!);
    await room.alarm();
    expect(alice.lastRoom().match!.turn).toBe(2);

    const lobby = fakeRoomObject();
    await lobby.command('alice', {
      type: 'create',
      code: CODE,
      name: 'Alice',
      maxPlayers: 2,
      turnSeconds: 60,
      turnLimit: 8,
    });
    const socket = lobby.attach('alice');
    vi.setSystemTime(Date.now() + ROOM_LIMITS.lobbyTtlMs);
    await lobby.room.alarm();
    expect(lobby.store.size).toBe(0);
    expect(socket.closed?.reason).toBe('room_closed');
  });
});

describe('removing a player', () => {
  const removal = (seat: string) => ({ type: 'remove', seat }) as const;

  it('frees the seat and its role, keeps the rest ready and shuts the door on that account', () => {
    let room = run(lobbyOf('alice', 'bob', 'carol'), 'carol', { type: 'lobby', ready: true });
    room = run(room, 'alice', { type: 'lobby', scenarioId: 'convertibilidad', president: 's2' });
    room = run(room, 'carol', { type: 'lobby', ready: true });
    room = run(room, 'alice', removal('s2'));
    expect(room.members.map(({ userId, ready }) => [userId, ready])).toEqual([
      ['alice', false],
      ['carol', true],
    ]);
    expect(room.president).toBeNull();
    for (const command of [{ type: 'join', name: 'Bob' }, { type: 'get' }, { type: 'leave' }] as const)
      expectRoomError(() => run(room, 'bob', command), 'removed');
    expect(run(room, 'dave', { type: 'join', name: 'Dave' }).members).toHaveLength(3);
    const view = roomView(room, 'alice', new Set(), now);
    expect(JSON.stringify(view)).not.toContain('bob');
  });

  it('is only for the host, about someone else, before the match', () => {
    const room = lobbyOf('alice', 'bob', 'carol');
    expectRoomError(() => run(room, 'bob', removal('s3')), 'not_host');
    expectRoomError(() => run(room, 'mallory', removal('s2')), 'not_member');
    expectRoomError(() => run(room, 'alice', removal('s1')), 'remove_self');
    expectRoomError(() => run(room, 'alice', removal('s9')), 'player_gone');
    const withBot = run(lobbyOf('alice', 'bob'), 'alice', { type: 'lobby', bots: 1 });
    expectRoomError(() => run(withBot, 'alice', removal(withBot.members[2]!.seat)), 'player_gone');
    const started = run(run(lobbyOf('alice', 'bob'), 'bob', { type: 'lobby', ready: true }), 'alice', {
      type: 'start',
    });
    expectRoomError(() => run(started, 'alice', removal('s2')), 'game_started');
    expect(parseRoomCommand('remove', { seat: 's2', userId: 'bob' })).toEqual(removal('s2'));
    expect(parseRoomCommand('remove', { seat: 'bob' })).toBeNull();
    expect(parseSocketCommand(JSON.stringify(removal('s2')))).toBeNull();
  });
});

describe('public rooms', () => {
  const HOST_LISTING = {
    code: CODE,
    host: 'Rocío Benítez',
    scenarioId: null,
    warMode: false,
    players: 1,
    maxPlayers: 2,
  };
  const listed = (db: D1Database, at = Date.now()) => listPublicRooms(db, at);

  beforeEach(() => vi.stubGlobal('WebSocketRequestResponsePair', class {}));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  async function publicRoom(db = createTestDb(), name = 'Rocío Benítez') {
    const object = fakeRoomObject({ DB: db } as Env);
    await object.command('alice', {
      type: 'create',
      code: CODE,
      name,
      maxPlayers: 2,
      turnSeconds: 60,
      turnLimit: 8,
    });
    const socket = object.attach('alice');
    await object.command('alice', { type: 'lobby', isPublic: true });
    return { ...object, db, socket };
  }

  it('are private until the host says otherwise, without asking for Ready again', () => {
    let room = run(lobbyOf('alice', 'bob'), 'bob', { type: 'lobby', ready: true });
    expect(roomView(room, 'bob', new Set(), now).isPublic).toBe(false);
    expect(roomListing(room, new Set(['alice', 'bob']))).toBeNull();
    expectRoomError(() => run(room, 'bob', { type: 'lobby', isPublic: true }), 'not_host');
    room = run(room, 'alice', { type: 'lobby', isPublic: true });
    expect(room.members[1]!.ready).toBe(true);
    expect(roomView(room, 'bob', new Set(), now).isPublic).toBe(true);
    expect(parseRoomCommand('lobby', { isPublic: 'yes' })).toBeNull();
  });

  it('count people only, and need a free seat and the host connected', () => {
    let room = run(lobbyOf('alice', 'bob'), 'alice', { type: 'lobby', isPublic: true, bots: 1 });
    expect(roomListing(room, new Set(['bob']))).toBeNull();
    expect(roomListing(room, new Set(['alice']))).toMatchObject({ players: 2, maxPlayers: 3 });
    room = run(room, 'carol', { type: 'join', name: 'carol' });
    expect(roomListing(room, new Set(['alice']))).toBeNull();
  });

  it('are listed with display names only and leave the list when they fill up or start', async () => {
    const { command, db } = await publicRoom();
    const [entry] = await listed(db);
    expect(entry).toEqual({ ...HOST_LISTING, openedAgo: expect.any(Number) });
    expect(JSON.stringify(entry)).not.toContain('alice');
    await command('bob', { type: 'join', name: 'Bob' });
    expect(await listed(db)).toEqual([]);
    await command('bob', { type: 'leave' });
    expect(await listed(db)).toHaveLength(1);
    await command('alice', { type: 'lobby', bots: 1 });
    await command('alice', { type: 'start' });
    expect(await listed(db)).toEqual([]);
  });

  it('come back to the list, and close the socket, when the host removes someone', async () => {
    const { command, db, attach } = await publicRoom();
    await command('bob', { type: 'join', name: 'Bob' });
    const socket = attach('bob');
    expect(await listed(db)).toEqual([]);
    await command('alice', { type: 'remove', seat: 's2' });
    expect(socket.closed).toEqual({ code: 1000, reason: 'removed' });
    expect(await listed(db)).toMatchObject([{ players: 1 }]);
    expect(await command('bob', { type: 'join', name: 'Bob' })).toMatchObject({
      status: 403,
      body: { error: 'removed' },
    });
  });

  it('leave the list when they turn private, empty or lose their host, and come back with it', async () => {
    const { command, db, socket, attach, room, store } = await publicRoom();
    await command('alice', { type: 'lobby', isPublic: false });
    expect(await listed(db)).toEqual([]);
    await command('alice', { type: 'lobby', isPublic: true });
    await room.webSocketClose(socket as unknown as WebSocket, 1001, '');
    expect(await listed(db)).toEqual([]);
    attach('alice');
    await command('alice', { type: 'lobby', warMode: true });
    expect(await listed(db)).toMatchObject([{ warMode: true }]);
    await command('alice', { type: 'leave' });
    expect(await listed(db)).toEqual([]);
    expect(store.size).toBe(0);
  });

  it('go stale with the lobby, even if their row could not be deleted', async () => {
    vi.useFakeTimers();
    const { db, room } = await publicRoom();
    const later = Date.now() + ROOM_LIMITS.lobbyTtlMs;
    expect(await listed(db, later - 1)).toHaveLength(1);
    expect(await listed(db, later)).toEqual([]);
    vi.setSystemTime(later);
    await room.alarm();
    expect(await db.prepare('select code from conquest_public_rooms').first()).toBeNull();
  });

  it('keep playing when the list fails, and catch up on the next change', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const db = createTestDb();
    const prepare = vi.spyOn(db, 'prepare').mockImplementation(() => {
      throw new Error('D1_ERROR: down');
    });
    const { command } = await publicRoom(db);
    expect((await command('alice', { type: 'get' })).body.isPublic).toBe(true);
    prepare.mockRestore();
    await command('alice', { type: 'lobby', events: false });
    expect(await listed(db)).toHaveLength(1);
  });

  it('hide host names that would not pass as usernames', async () => {
    const { db } = await publicRoom(createTestDb(), '<b>x</b>');
    expect(await listed(db)).toMatchObject([{ host: null }]);
    for (const [name, shown] of [
      ['Rocío Benítez', 'Rocío Benítez'],
      ['ana.01', 'ana.01'],
      ['Al', null],
      ['Аdmin', null],
      ['ana@mail.com', null],
    ])
      expect(publicName(name!)).toBe(shown);
  });

  it('can be opened in a room stored before the list existed', () => {
    const { openedAt: _openedAt, isPublic: _isPublic, ...stored } = lobbyOf('alice');
    expect(roomView(stored, 'alice', new Set(), now).isPublic).toBe(false);
    const room = run(stored, 'alice', { type: 'lobby', isPublic: true });
    expect(roomListing(room, new Set(['alice']))!.openedAt).toBe(room.updatedAt);
  });
});

describe('conquest room routes', () => {
  let env: Env;
  let forwarded: Request[];
  const objects = new Map<string, ReturnType<typeof fakeRoomObject>>();

  beforeEach(() => {
    vi.stubGlobal('WebSocketRequestResponsePair', class {});
    forwarded = [];
    objects.clear();
    const namespace = {
      idFromName: (name: string) => ({ name }),
      get: (id: { name: string }) => ({
        fetch: async (input: string, init?: RequestInit) => {
          const request = new Request(input, init);
          forwarded.push(request.clone());
          if (new URL(request.url).pathname === '/ws') return new Response('upgraded');
          if (!objects.has(id.name)) objects.set(id.name, fakeRoomObject());
          return objects.get(id.name)!.room.fetch(request);
        },
      }),
    };
    env = {
      DB: createTestDb(),
      ASSETS: {} as Fetcher,
      BETTER_AUTH_SECRET: 'test-secret-with-enough-entropy-0123456789abcdef',
      WEB_URL,
      CONQUEST_ROOMS: namespace as unknown as DurableObjectNamespace,
    };
  });
  afterEach(() => vi.unstubAllGlobals());

  function call(path: string, user: string | null, init: RequestInit = {}) {
    const request = new Request(`${WEB_URL}/api/conquest/rooms${path}`, {
      ...init,
      headers: { 'content-type': 'application/json', origin: WEB_URL, ...init.headers },
    });
    const session = user ? { user: { id: user, isAnonymous: true }, session: { id: 'session-1' } } : null;
    const auth = { api: { getSession: async () => session } } as unknown as Auth;
    const ctx: RouteContext = { env, request, url: new URL(request.url), auth };
    return conquestRooms(ctx).catch(errorResponse);
  }

  const post = (path: string, user: string | null, body: unknown) =>
    call(path, user, { method: 'POST', body: JSON.stringify(body) });

  it('creates a room for a guest session and joins by code', async () => {
    expect((await post('', null, { name: 'Ana' })).status).toBe(401);
    const created = await post('', 'guest-1', { name: 'Ana', maxPlayers: 2 });
    expect(created.status).toBe(200);
    const { code } = (await created.json()) as RoomView;
    expect(isRoomCode(code)).toBe(true);
    const joined = await post(`/${code}/join`, 'guest-2', { name: 'Beto' });
    expect(((await joined.json()) as RoomView).you).toBe('s2');
    expect((await call(`/${code}`, 'guest-2')).status).toBe(200);
    expect((await call(`/${code}`, 'guest-3')).status).toBe(403);
  });

  it('never lets the body pick the acting user', async () => {
    const { code } = (await (await post('', 'host', { name: 'Ana' })).json()) as RoomView;
    await post(`/${code}/lobby`, 'host', { party: 'pro', userId: 'someone-else' });
    const body = (await forwarded.at(-1)!.json()) as { userId: string; command: RoomCommand };
    expect(body).toEqual({ userId: 'host', command: { type: 'lobby', party: 'pro' } });
  });

  it('rejects unknown paths, bad codes and malformed bodies', async () => {
    expect((await call('/not-a-code', 'u')).status).toBe(404);
    expect((await call(`/${CODE}/extra/path`, 'u')).status).toBe(404);
    expect((await post(`/${CODE}/explode`, 'u', {})).status).toBe(404);
    expect((await post(`/${CODE}/actions`, 'u', { actions: 'all' })).status).toBe(400);
    expect((await post('', 'u', { name: 'Ana', maxPlayers: 99 })).status).toBe(400);
    expect((await post(`/${CODE}/join`, 'u', { name: 'Ana' })).status).toBe(404);
    expect((await post(`/${CODE}/event`, 'u', { choice: 'a' })).status).toBe(400);
  });

  it('routes event answers to the room with the session user', async () => {
    const { code } = (await (await post('', 'host', { name: 'Ana' })).json()) as RoomView;
    const answered = await post(`/${code}/event`, 'host', { choice: 1, userId: 'other' });
    expect(answered.status).toBe(409);
    const body = (await forwarded.at(-1)!.json()) as { userId: string; command: RoomCommand };
    expect(body).toEqual({ userId: 'host', command: { type: 'event', choice: 1 } });
  });

  it('routes ballots with the session user and refuses malformed ones', async () => {
    const { code } = (await (await post('', 'host', { name: 'Ana' })).json()) as RoomView;
    expect((await post(`/${code}/vote`, 'host', { ballot: 'nobody' })).status).toBe(400);
    expect((await post(`/${code}/vote`, 'host', { ballot: 'pj', userId: 'other' })).status).toBe(409);
    const body = (await forwarded.at(-1)!.json()) as { userId: string; command: RoomCommand };
    expect(body).toEqual({ userId: 'host', command: { type: 'vote', ballot: 'pj' } });
  });

  async function grant(userId: string, entitlement: string) {
    const created = new Date().toISOString();
    await env.DB.prepare(
      `insert or ignore into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
       values (?1, 'Test', ?2, 0, ?3, ?3, 0)`,
    )
      .bind(userId, `${userId}@example.test`, created)
      .run();
    await env.DB.prepare('insert into user_entitlements (id, user_id, entitlement) values (?1, ?2, ?3)')
      .bind(crypto.randomUUID(), userId, entitlement)
      .run();
  }

  it('checks the host entitlement from D1 before picking and on start', async () => {
    const { code } = (await (await post('', 'host', { name: 'Ana' })).json()) as RoomView;
    await post(`/${code}/join`, 'guest', { name: 'Beto' });
    await post(`/${code}/lobby`, 'guest', { ready: true, home: HOME });
    expect((await post(`/${code}/lobby`, 'host', { scenarioId: 'atlantida' })).status).toBe(400);
    const locked = await post(`/${code}/lobby`, 'host', { scenarioId: 'convertibilidad' });
    expect(locked.status).toBe(403);
    expect(await locked.json()).toMatchObject({ error: 'scenario_locked' });
    await grant('host', 'mode_historical');
    const picked = await post(`/${code}/lobby`, 'host', { scenarioId: 'convertibilidad' });
    expect(((await picked.json()) as RoomView).scenarioId).toBe('convertibilidad');
    await post(`/${code}/lobby`, 'guest', { ready: true });
    const started = await post(`/${code}/start`, 'host', { entitlements: ['spoofed'] });
    expect(started.status).toBe(200);
    expect(((await started.json()) as RoomView).match!.scenarioId).toBe('convertibilidad');
    const body = (await forwarded.at(-1)!.json()) as { command: RoomCommand };
    expect(body.command).toEqual({ type: 'start', entitlements: ['mode_historical'] });
  });

  it('refuses a scenario start once the host lost the entitlement', async () => {
    const { code } = (await (await post('', 'host', { name: 'Ana' })).json()) as RoomView;
    await post(`/${code}/join`, 'guest', { name: 'Beto' });
    await grant('host', 'full_access');
    await post(`/${code}/lobby`, 'host', { scenarioId: 'corralito_2001' });
    await post(`/${code}/lobby`, 'guest', { ready: true, home: HOME });
    await env.DB.prepare('delete from user_entitlements where user_id = ?1').bind('host').run();
    const started = await post(`/${code}/start`, 'host', {});
    expect(started.status).toBe(403);
    expect(await started.json()).toMatchObject({ error: 'scenario_locked' });
  });

  it('routes presidential answers with the session user and refuses non-presidents', async () => {
    const { code } = (await (await post('', 'host', { name: 'Ana' })).json()) as RoomView;
    await post(`/${code}/join`, 'guest', { name: 'Beto' });
    await post(`/${code}/lobby`, 'guest', { ready: true, home: HOME });
    await post(`/${code}/start`, 'host', {});
    expect((await post(`/${code}/presidential`, 'host', { decision: { choice: 'x' } })).status).toBe(400);
    const answered = await post(`/${code}/presidential`, 'guest', {
      decision: { choice: 0 },
      userId: 'host',
    });
    expect(answered.status).toBe(422);
    expect(await answered.json()).toMatchObject({ error: 'presidential:no_presidency' });
    const body = (await forwarded.at(-1)!.json()) as { userId: string; command: RoomCommand };
    expect(body).toEqual({ userId: 'guest', command: { type: 'presidential', decision: { choice: 0 } } });
  });

  it('rate limits room creation per user', async () => {
    for (let i = 0; i < 5; i++) expect((await post('', 'spammer', { name: 'Ana' })).status).toBe(200);
    expect((await post('', 'spammer', { name: 'Ana' })).status).toBe(429);
  });

  it('checks the origin on socket upgrades and overwrites a spoofed user header', async () => {
    const ws = (headers: Record<string, string>) => call(`/${CODE}/ws`, 'alice', { headers });
    expect((await ws({ origin: 'https://evil.test', upgrade: 'websocket' })).status).toBe(403);
    expect((await ws({ upgrade: 'websocket', origin: '' })).status).toBe(403);
    expect((await ws({})).status).toBe(426);
    const response = await ws({ upgrade: 'websocket', [ROOM_USER_HEADER]: 'bob' });
    expect(await response.text()).toBe('upgraded');
    expect(forwarded.at(-1)!.headers.get(ROOM_USER_HEADER)).toBe('alice');
  });
});
