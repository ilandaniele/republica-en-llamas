import { describe, expect, it } from 'vitest';
import type { ConquestMatch } from '@republica/game-engine';
import { advanceOnDeadline, applyRoomCommand, upgradeRoom } from '../conquest/room.js';
import { parseRoomCommand, parseSocketCommand } from '../conquest/schema.js';
import { ROOM_LIMITS } from '../conquest/limits.js';
import type { RoomCommand, RoomRecord } from '../conquest/types.js';
import { roomView } from '../conquest/view.js';

const NOW = 1_000_000;

function run(room: RoomRecord | null, userId: string, command: RoomCommand): RoomRecord {
  return applyRoomCommand(room, userId, command, { now: NOW, seed: 42 })!;
}

function lobby(): RoomRecord {
  const options = { name: 'Ana', maxPlayers: 4, turnSeconds: 60, turnLimit: 8 };
  const created = run(null, 'ana', { type: 'create', code: 'ABCDEFGHJK', ...options });
  return run(created, 'bob', { type: 'join', name: 'Bob' });
}

function started(): RoomRecord {
  const picked = run(lobby(), 'ana', { type: 'lobby', trade: 'journalist' });
  const ready = run(picked, 'bob', { type: 'lobby', ready: true, home: '50' });
  return run(ready, 'ana', { type: 'start' });
}

/** The room in the round whose close holds the elections. */
const onElectionDay = (room: RoomRecord): RoomRecord => ({ ...room, match: { ...room.match!, turn: 3 } });
const view = (room: RoomRecord, userId: string) => roomView(room, userId, new Set(), NOW);
const errorOf = (action: () => unknown) => {
  try {
    action();
  } catch (error) {
    return (error as { code: string }).code;
  }
  return null;
};

describe('trades in the lobby', () => {
  it('accepts a known trade or none', () => {
    expect(parseRoomCommand('lobby', { trade: 'doctor' })).toEqual({ type: 'lobby', trade: 'doctor' });
    expect(parseRoomCommand('lobby', { trade: null })).toEqual({ type: 'lobby', trade: null });
    for (const trade of ['none', 'wizard', 3, ['doctor']])
      expect(parseRoomCommand('lobby', { trade })).toBeNull();
  });

  it('shows everyone’s trade, gives bots one and starts the match with them', () => {
    const waiting = lobby();
    expect(view(waiting, 'bob').members.map(({ trade }) => trade)).toEqual([null, null]);
    const room = started();
    expect(view(room, 'bob').members[0]!.trade).toBe('journalist');
    expect(room.match!.seats.map(({ career }) => career.path)).toEqual(['journalist', 'none']);
    const bots = run(lobby(), 'ana', { type: 'lobby', bots: 2 });
    expect(bots.members.filter(({ bot }) => bot).every(({ trade }) => trade)).toBe(true);
  });
});

describe('votes in a room', () => {
  it('parses a ballot over HTTP and the socket', () => {
    expect(parseRoomCommand('vote', { ballot: 'pj', seat: 's2' })).toEqual({ type: 'vote', ballot: 'pj' });
    expect(parseSocketCommand('{"type":"vote","ballot":"blank"}')).toEqual({ type: 'vote', ballot: 'blank' });
    expect(parseRoomCommand('vote', { ballot: 'nobody' })).toBeNull();
    expect(parseRoomCommand('vote', {})).toBeNull();
  });

  it('takes one only on election rounds and until the turn is sent', () => {
    const vote: RoomCommand = { type: 'vote', ballot: 'blank' };
    expect(errorOf(() => run(lobby(), 'ana', vote))).toBe('not_playing');
    expect(errorOf(() => run(started(), 'ana', vote))).toBe('vote:no_vote');
    const voted = run(onElectionDay(started()), 'ana', vote);
    const changed = run(voted, 'ana', { type: 'vote', ballot: 'ucr' });
    expect(changed.votes).toEqual({ s1: 'ucr' });
    const sent = run(changed, 'ana', { type: 'end_turn' });
    expect(errorOf(() => run(sent, 'ana', vote))).toBe('already_submitted');
    expect(errorOf(() => run(voted, 'mallory', vote))).toBe('not_member');
  });

  it('keeps the ballot secret and counts it when the round closes', () => {
    const voted = run(onElectionDay(started()), 'ana', { type: 'vote', ballot: 'blank' });
    expect(view(voted, 'ana').vote).toBe('blank');
    expect(view(voted, 'bob').vote).toBeNull();
    expect(JSON.stringify(view(voted, 'bob'))).not.toContain('blank');
    const closed = advanceOnDeadline(voted, voted.deadline!);
    expect(closed.votes).toEqual({});
    expect(closed.match!.seats[0]!.politics!.followUp).toMatchObject({ cardId: 'vote_blank' });
    expect(view(closed, 'bob').match!.seats[0]!.politics).toBeUndefined();
  });

  it('drops the ballot of whoever leaves', () => {
    const voted = run(onElectionDay(started()), 'ana', { type: 'vote', ballot: 'blank' });
    expect(run(voted, 'ana', { type: 'leave' }).votes ?? {}).not.toHaveProperty('s1');
  });
});

describe('orders the server refuses', () => {
  const plan = (room: RoomRecord, action: object) =>
    errorOf(() => {
      const command = parseRoomCommand('plan', { actions: [action] });
      if (!command) throw Object.assign(new Error(), { code: 'malformed' });
      return run(room, 'ana', command);
    });

  it('come from seats without the office, the troops or the cells they need', () => {
    const room = started();
    expect(plan(room, { type: 'economic_measure', measure: 'raise_rates' })).toBe('plan:not_president');
    expect(plan(room, { type: 'state_of_siege', active: true })).toBe('plan:not_president');
    expect(plan(room, { type: 'train_troops', province: '02' })).toBe('plan:not_commanded');
    expect(plan(room, { type: 'civil_war' })).toMatch(/^plan:/);
    expect(plan(room, { type: 'organize_cell' })).toBe('plan:rebels_need_leader');
    expect(plan(room, { type: 'work' })).toBeNull();
  });

  it('are not orders of an online match', () => {
    for (const action of [
      { type: 'join_party', party: 'pj' },
      { type: 'cast_vote', ballot: 'pj' },
      { type: 'end_turn' },
      { type: 'presidential_decision', decision: { choice: 0 } },
    ])
      expect(plan(started(), action)).toBe('malformed');
  });

  it('fit in a message even at their longest', () => {
    const order = { type: 'handle_protest', province: '02', method: 'negotiate', unit: 'gendarmerie' };
    const message = JSON.stringify({ type: 'end_turn', actions: [order, order] });
    expect(message.length).toBeLessThan(ROOM_LIMITS.messageBytes / 4);
    expect(parseSocketCommand(message)).toMatchObject({ actions: [order, order] });
  });
});

/** The record as rooms were stored before trades, politics and force types came online. */
function storedBefore(room: RoomRecord): RoomRecord {
  const { politics: _politics, ...match } = room.match!;
  const provinces = Object.fromEntries(
    Object.entries(match.provinces).map(([id, { units: _units, ...province }]) => [id, province]),
  );
  const seats = match.seats.map(({ life: _life, politics: _own, ...seat }) => seat);
  const members = room.members.map(({ trade: _trade, ...member }) => member);
  return { ...room, members, match: { ...match, provinces, seats } as ConquestMatch };
}

describe('rooms stored by the previous version', () => {
  it('gain the new systems, keep their orders and play on', () => {
    const planned = run(started(), 'ana', { type: 'plan', actions: [{ type: 'fundraise' }] });
    const room = upgradeRoom(storedBefore(planned));
    expect(room.match!.politics).toBeDefined();
    expect(room.plans).toEqual({ s1: [{ type: 'fundraise' }] });
    expect(upgradeRoom(room)).toBe(room);
    expect(view(room, 'ana').members[0]!.trade).toBeNull();
    let next = run(room, 'ana', { type: 'end_turn' });
    next = run(next, 'bob', { type: 'end_turn' });
    while (next.status === 'playing') next = advanceOnDeadline(next, next.deadline!);
    expect(next.status).toBe('finished');
  });

  it('leaves lobbies alone', () => {
    const room = lobby();
    expect(upgradeRoom(room)).toBe(room);
  });
});
