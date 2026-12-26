import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROOM_LIMITS } from '../conquest/limits.js';
import {
  DAILY_MATCHES,
  ONLINE_LEADERBOARD_SQL,
  finalRanking,
  onlineLeaderboard,
  recordRanking,
} from '../conquest/ranking.js';
import type { RankedPlayer, RoomRanking, RoomRecord } from '../conquest/types.js';
import type { Env } from '../env.js';
import { usernameKey } from '../username.js';
import { createTestDb } from './d1.js';
import { fakeRoomObject } from './fakeRoomObject.js';

const DAY = '2026-12-22';
const NOW = Date.parse(`${DAY}T23:59:00Z`);
let db: D1Database;

async function addUser(id: string, isAnonymous = 0): Promise<void> {
  await db
    .prepare(
      `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
       values (?1, 'Real Name', ?2, 0, ?3, ?3, ?4)`,
    )
    .bind(id, `${id}@example.test`, DAY, isAnonymous)
    .run();
  if (isAnonymous) return;
  const username = `jugador_${id}`;
  await db
    .prepare('insert into profiles (id, username, username_key) values (?1, ?2, ?3)')
    .bind(id, username, usernameKey(username))
    .run();
}

const player = (userId: string, extra: Partial<RankedPlayer> = {}): RankedPlayer => ({
  userId,
  present: true,
  won: false,
  score: 10,
  ...extra,
});
const ranking = (players: RankedPlayer[], playedOn = DAY): RoomRanking => ({
  status: 'pending',
  players,
  playedOn,
});
const record = async (room: string, players: RankedPlayer[], playedOn?: string) =>
  (await recordRanking(db, room, ranking(players, playedOn))).status;
const stored = async () =>
  (
    await db
      .prepare('select room, user_id, won, score from conquest_online_results order by room, user_id')
      .all<{ room: string; user_id: string; won: number; score: number }>()
  ).results;

beforeEach(async () => {
  db = createTestDb();
  for (const id of ['alice', 'bob', 'carol']) await addUser(id);
  await addUser('guest', 1);
});

describe('recording a finished match', () => {
  it('keeps one row per account and room, however many times it is written', async () => {
    const players = [player('alice', { won: true, score: 40 }), player('bob'), player('guest')];
    expect(await record('A', players)).toBe('counted');
    expect(await record('A', [player('alice'), player('bob', { won: true })])).toBe('counted');
    expect(await stored()).toEqual([
      { room: 'A', user_id: 'alice', won: 1, score: 40 },
      { room: 'A', user_id: 'bob', won: 0, score: 10 },
    ]);
  });

  it('needs two accounts at the end; guests and absent players do not make up the number', async () => {
    const away = player('bob', { present: false, score: 0 });
    expect(await record('A', [player('alice', { won: true }), player('guest')])).toBe('few_accounts');
    expect(await record('B', [player('alice', { won: true }), away])).toBe('few_accounts');
    expect(await record('C', [player('alice', { won: true }), player('deleted')])).toBe('few_accounts');
    expect(await stored()).toEqual([]);
    expect(await record('D', [player('alice', { won: true }), player('carol'), away])).toBe('counted');
    expect((await stored()).find(({ user_id }) => user_id === 'bob')).toMatchObject({ won: 0, score: 0 });
  });

  it('counts the same accounts a few times per UTC day, in any order and with any guests', async () => {
    const pair = [player('alice', { won: true }), player('bob')];
    for (let match = 0; match < DAILY_MATCHES; match++)
      expect(await record(`A${match}`, pair)).toBe('counted');
    expect(await record('B', [...pair].reverse())).toBe('daily_limit');
    expect(await record('B', [...pair, player('guest')])).toBe('daily_limit');
    expect(await record('A0', pair)).toBe('counted');
    expect(await stored()).toHaveLength(DAILY_MATCHES * 2);
    expect(await record('C', [...pair, player('carol')])).toBe('counted');
    expect(await record('D', pair, '2026-12-23')).toBe('counted');
  });

  it('never gives the win to a seat the bot was covering or that left', () => {
    const seat = (id: string, extra = {}) => ({
      id,
      bot: false,
      ai: false,
      left: false,
      score: 30,
      ...extra,
    });
    const room = {
      members: ['alice', 'bob', 'carol'].map((userId, index) => ({ userId, seat: `s${index + 1}` })),
      match: {
        winners: ['s1', 's2', 's3'],
        seats: [seat('s1', { ai: true }), seat('s2', { left: true }), seat('s3')],
      },
    } as unknown as RoomRecord;
    const { players, playedOn } = finalRanking(room, NOW);
    expect(playedOn).toBe(DAY);
    expect(players).toEqual([
      { userId: 'alice', present: false, won: false, score: 0 },
      { userId: 'bob', present: false, won: false, score: 0 },
      { userId: 'carol', present: true, won: true, score: 30 },
    ]);
  });
});

describe('online leaderboard', () => {
  it('orders by wins and then best score, with public names only', async () => {
    await record('A', [player('alice', { won: true, score: 20 }), player('bob', { score: 90 })]);
    await record('B', [player('alice', { score: 5 }), player('carol', { won: true, score: 50 })]);
    expect(await onlineLeaderboard(db)).toEqual([
      { username: 'jugador_carol', wins: 1, matches: 1, best_score: 50 },
      { username: 'jugador_alice', wins: 1, matches: 2, best_score: 20 },
      { username: 'jugador_bob', wins: 0, matches: 1, best_score: 90 },
    ]);
  });

  it('answers at most 50 rows and reads the index instead of the table', async () => {
    const crowd = Array.from({ length: 55 }, (_, index) => `u${index}`);
    for (const id of crowd) await addUser(id);
    await record(
      'A',
      crowd.map((id) => player(id)),
    );
    expect(await onlineLeaderboard(db)).toHaveLength(50);
    const { results } = await db
      .prepare(`explain query plan ${ONLINE_LEADERBOARD_SQL}`)
      .bind(50)
      .all<{ detail: string }>();
    expect(results.map(({ detail }) => detail).join('\n')).toContain(
      'COVERING INDEX conquest_online_results_board_idx',
    );
  });
});

describe('the room when its match ends', () => {
  beforeEach(() => {
    vi.stubGlobal('WebSocketRequestResponsePair', class {});
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  async function startedRoom(rival: string) {
    const object = fakeRoomObject({ DB: db } as Env);
    const { command } = object;
    await command('alice', {
      type: 'create',
      code: 'ABCDEFGHJK',
      name: 'Alice',
      maxPlayers: 2,
      turnSeconds: 60,
      turnLimit: 8,
    });
    await command(rival, { type: 'join', name: 'Rival' });
    await command(rival, { type: 'lobby', ready: true });
    let view = (await command('alice', { type: 'start' })).body;
    const finish = async () => {
      while (view.status === 'playing') {
        await command(rival, { type: 'end_turn' });
        view = (await command('alice', { type: 'end_turn' })).body;
      }
      return view;
    };
    return { ...object, finish };
  }

  it('writes the result itself and tells each player that it counted', async () => {
    const { finish, command } = await startedRoom('bob');
    const view = await finish();
    expect(view).toMatchObject({ status: 'finished', ranking: 'counted' });
    expect((await command('bob', { type: 'get' })).body.ranking).toBe('counted');
    const winners = view.match!.winners;
    expect(await stored()).toEqual([
      {
        room: view.code,
        user_id: 'alice',
        won: Number(winners.includes('s1')),
        score: view.match!.seats[0]!.score,
      },
      {
        room: view.code,
        user_id: 'bob',
        won: Number(winners.includes('s2')),
        score: view.match!.seats[1]!.score,
      },
    ]);
    expect(JSON.stringify(view)).not.toContain('"bob"');
  });

  it('tells a guest and their rival why it did not count', async () => {
    const { finish, command } = await startedRoom('guest');
    expect((await finish()).ranking).toBe('few_accounts');
    expect((await command('guest', { type: 'get' })).body.ranking).toBe('guest');
    expect(await stored()).toEqual([]);
  });

  it('ends the match even if D1 is down, and writes the result on the next alarm', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { finish, room, alarm, command } = await startedRoom('bob');
    const prepare = vi.spyOn(db, 'prepare').mockImplementation(() => {
      throw new Error('D1_ERROR: down');
    });
    expect(await finish()).toMatchObject({ status: 'finished', ranking: 'pending' });
    expect(alarm()).toBe(NOW + ROOM_LIMITS.rankingRetryMs);
    prepare.mockRestore();
    vi.setSystemTime(alarm()!);
    await room.alarm();
    expect((await command('bob', { type: 'get' })).body.ranking).toBe('counted');
    expect(await stored()).toHaveLength(2);
    expect(alarm()).toBe(NOW + ROOM_LIMITS.finishedTtlMs);
  });

  it('still writes the result when everyone leaves before D1 comes back', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { finish, room, alarm, command } = await startedRoom('bob');
    const prepare = vi.spyOn(db, 'prepare').mockImplementation(() => {
      throw new Error('D1_ERROR: down');
    });
    await finish();
    await command('alice', { type: 'leave' });
    await command('bob', { type: 'leave' });
    prepare.mockRestore();
    vi.setSystemTime(alarm()!);
    await room.alarm();
    expect(await stored()).toHaveLength(2);
  });

  it('keeps showing rooms that finished before the ranking existed', async () => {
    const { finish, store } = await startedRoom('bob');
    await finish();
    const [key, saved] = [...store].find(([, value]) => (value as RoomRecord).ranking)!;
    const { ranking: _ranking, ...old } = saved as RoomRecord;
    const later = fakeRoomObject({ DB: db } as Env);
    later.store.set(key, old);
    expect((await later.command('bob', { type: 'get' })).body).toMatchObject({
      status: 'finished',
      ranking: null,
    });
  });
});
