import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_SAVED_GAMES, savedGameOf } from '@republica/game-engine';
import type { ConquestRecord } from '@republica/game-engine';
import type { Auth } from '../auth.js';
import type { RouteContext } from '../context.js';
import type { Env } from '../env.js';
import { cleanupStaleRows } from '../cleanup.js';
import { errorResponse } from '../http.js';
import { USER_LIMITS } from '../rateLimit.js';
import {
  CONQUEST_LEADERBOARD_SQL,
  conquestLeaderboard,
  startConquest,
  submitConquest,
} from '../routes/conquestRuns.js';
import {
  CONQUEST_SAVE_BODY_BYTES,
  CONQUEST_SAVE_MAX_BYTES,
  deleteConquestSave,
  getConquestSave,
  getConquestSaves,
  putConquestSave,
} from '../routes/conquestSaves.js';
import { CONQUEST_TICKET_DAYS } from '../tickets.js';
import { playConquest } from './conquestPlay.js';
import { createTestDb } from './d1.js';

const WEB_URL = 'https://game.test';
const DAY_MS = 86_400_000;
const PAST = 'b1f8e0d2-0000-4000-8000-000000000000';

type Handler = (ctx: RouteContext) => Promise<Response>;
type Player = { id: string; isAnonymous?: boolean } | null;

const ALICE: Player = { id: 'alice' };
const BOB: Player = { id: 'bob' };
const GUEST: Player = { id: 'guest', isAnonymous: true };

let db: D1Database;

async function call(handler: Handler, path: string, player: Player, method = 'GET', body?: unknown) {
  const request = new Request(`${WEB_URL}/api/conquest/${path}`, {
    method,
    headers: { 'content-type': 'application/json', origin: WEB_URL },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const auth = {
    api: {
      getSession: async () =>
        player && { user: { isAnonymous: false, ...player }, session: { id: 'session-1' } },
    },
  } as unknown as Auth;
  const env = { DB: db, WEB_URL } as unknown as Env;
  const response = await handler({ env, request, url: new URL(request.url), auth }).catch(errorResponse);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { status: response.status, body: (await response.json()) as any };
}

const read = (player: Player = ALICE, query = '') => call(getConquestSave, `save${query}`, player);
const list = (player: Player = ALICE) => call(getConquestSaves, 'saves', player);
const write = (save: unknown, baseRevision: string | null, player: Player = ALICE) =>
  call(putConquestSave, 'save', player, 'PUT', { save, baseRevision });
const remove = (revision: string, player: Player = ALICE) =>
  call(deleteConquestSave, `save?revision=${revision}`, player, 'DELETE');
const start = (player: Player = ALICE) => call(startConquest, 'start', player, 'POST', {});
const submit = (body: unknown, player: Player = ALICE) =>
  call(submitConquest, 'submit', player, 'POST', body);
const board = (query = '') => call(conquestLeaderboard, `leaderboard${query}`, null);

async function addUser(id: string, isAnonymous = false): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
       values (?1, 'Test', ?2, 0, ?3, ?3, ?4)`,
    )
    .bind(id, `${id}@example.test`, now, isAnonymous ? 1 : 0)
    .run();
  await db.prepare('insert into profiles (id, username) values (?1, ?2)').bind(id, `jugador_${id}`).run();
}

async function count(table: string): Promise<number> {
  const row = await db.prepare(`select count(*) as n from ${table}`).first<{ n: number }>();
  return row!.n;
}

async function finishedGame(player = ALICE, options = playConquest(1, { turns: 0 }).record.setup) {
  const { ticketId, seed } = (await start(player)).body as { ticketId: string; seed: number };
  const { scenarioId, ...rest } = options;
  const { game, record } = playConquest(seed, {
    options: { playerName: 'Ana', ...rest, ...(scenarioId && { scenarioId }) },
  });
  return { game, body: { ...record, ticketId } satisfies ConquestRecord };
}

async function insertRun(userId: string, startAs: string, score: number): Promise<void> {
  await db
    .prepare(
      `insert into conquest_runs (id, user_id, ticket_id, seed, home, war_mode, start_as, score, turns, status,
         best_office, moves, moves_hash, created_at)
       values (?1, ?2, ?1, 1, '14', 0, ?3, ?4, 40, 'finished', 'concejal', '[]', ?1, ?5)`,
    )
    .bind(crypto.randomUUID(), userId, startAs, score, new Date().toISOString())
    .run();
}

beforeEach(async () => {
  db = createTestDb();
  await addUser('alice');
  await addUser('bob');
  await addUser('guest', true);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('conquest cloud save', () => {
  it('is only for signed-in accounts', async () => {
    const save = playConquest(1, { turns: 1 });
    for (const [player, status] of [
      [null, 401],
      [GUEST, 403],
    ] as const) {
      expect((await read(player)).status).toBe(status);
      expect((await write(save, null, player)).status).toBe(status);
      expect((await remove(PAST, player)).status).toBe(status);
    }
    expect(await count('conquest_games')).toBe(0);
  });

  it('keeps one row per game, seen only by its owner', async () => {
    expect((await read()).body).toEqual({ cloud: null });
    const early = playConquest(1, { turns: 1 });
    const late = playConquest(1, { turns: 2 });
    const first = await write(early, null);
    const second = await write(late, first.body.revision);
    expect(second.status).toBe(200);
    expect(second.body.revision).not.toBe(first.body.revision);

    expect((await read()).body.cloud).toMatchObject({ save: late, revision: second.body.revision });
    expect((await read(BOB)).body).toEqual({ cloud: null });
    expect(await count('conquest_games')).toBe(1);
  });

  it('never overwrites or deletes a save the client has not seen', async () => {
    const save = playConquest(1, { turns: 2 });
    const other = playConquest(2, { turns: 1 });
    const { revision } = (await write(save, null)).body;
    expect((await write(save, null)).status).toBe(409);
    expect((await write(save, PAST)).status).toBe(409);
    expect((await write(other, PAST)).status).toBe(409);
    expect((await remove(PAST)).status).toBe(409);
    expect((await remove(revision, BOB)).status).toBe(409);
    expect((await read()).body.cloud).toMatchObject({ save, revision });

    expect((await remove(revision)).status).toBe(200);
    expect((await write(other, revision)).status).toBe(409);
    expect((await read()).body).toEqual({ cloud: null });
  });

  it('lists the games of the account, the last one first, and reads the one asked for', async () => {
    const first = playConquest(1, { turns: 1 });
    const second = playConquest(2, { turns: 2 });
    await write(first, null);
    const { revision } = (await write(second, null)).body;
    await db.prepare("update conquest_games set updated_at = '2020-01-01' where seed = 1").run();

    const { saves } = (await list()).body;
    expect(saves.map(({ id }: { id: number }) => id)).toEqual([2, 1]);
    expect(saves[0]).toEqual({ ...savedGameOf(second.game), revision, updatedAt: expect.any(String) });
    expect((await list(BOB)).body).toEqual({ saves: [] });
    expect((await list(GUEST)).status).toBe(403);

    expect((await read(ALICE, '?id=1')).body.cloud.save).toEqual(first);
    expect((await read(ALICE, `?revision=${revision}`)).body.cloud.save).toEqual(second);
    expect((await read(BOB, '?id=1')).body).toEqual({ cloud: null });
    expect((await read(ALICE, '?id=x')).status).toBe(400);
    expect((await read()).body.cloud.save).toEqual(second);
  });

  it('stops at the most games an account can keep, and goes on saving those', async () => {
    let revision = '';
    for (let seed = 1; seed <= MAX_SAVED_GAMES; seed += 1)
      ({ revision } = (await write(playConquest(seed, { turns: 0 }), null)).body);
    expect((await write(playConquest(99, { turns: 0 }), null)).status).toBe(422);
    expect((await write(playConquest(MAX_SAVED_GAMES, { turns: 1 }), revision)).status).toBe(200);
    expect(await count('conquest_games')).toBe(MAX_SAVED_GAMES);
  });

  it('takes over the single save of the previous version, once per revision', async () => {
    const old = playConquest(7, { turns: 2 });
    const insert = 'insert into conquest_saves (user_id, revision, save, updated_at) values (?1, ?2, ?3, ?4)';
    await db.prepare(insert).bind('alice', PAST, JSON.stringify(old), '2026-12-01T00:00:00Z').run();
    expect((await list()).body.saves).toMatchObject([{ id: 7, revision: PAST, turn: old.game.turn }]);
    expect((await remove(PAST)).status).toBe(200);
    expect((await list()).body.saves).toEqual([]);
  });

  it('refuses malformed, damaged and oversized saves', async () => {
    const save = playConquest(1, { turns: 1 });
    expect((await write({ ...save, game: { ...save.game, turn: 99 } }, null)).status).toBe(400);
    expect((await write(null, null)).status).toBe(400);
    expect((await write(save, 'latest')).status).toBe(400);
    expect((await remove("' or 1=1 --")).status).toBe(400);
    const padded = { ...save, game: { ...save.game, padding: 'x'.repeat(CONQUEST_SAVE_BODY_BYTES) } };
    expect((await write(padded, null)).status).toBe(413);
    expect(await count('conquest_games')).toBe(0);
  });

  it('carries a valid party emblem, or the word that there is none', async () => {
    const save = playConquest(1, { turns: 1 });
    let revision: string | null = null;
    for (const emblem of [
      { kind: 'builtin', id: 'sun' },
      { kind: 'picture', src: `data:image/webp;base64,UklGR${'A'.repeat(8000)}` },
      null,
    ]) {
      const written = await write({ ...save, emblem }, revision);
      expect(written.status).toBe(200);
      revision = written.body.revision;
      expect((await read()).body.cloud.save).toEqual({ ...save, emblem });
    }
  });

  it.each([
    ['an SVG', { kind: 'picture', src: 'data:image/svg+xml;base64,PHN2Zz4=' }],
    ['a page dressed as a picture', { kind: 'picture', src: 'data:image/webp;base64,PGh0bWw+' }],
    ['a remote image', { kind: 'picture', src: 'https://example.test/a.webp' }],
    ['a huge picture', { kind: 'picture', src: `data:image/jpeg;base64,/9j/${'A'.repeat(33_000)}` }],
    ['an unknown drawing', { kind: 'builtin', id: 'constructor' }],
  ])('keeps the save and drops an emblem that is %s', async (_name, emblem) => {
    const save = playConquest(1, { turns: 1 });
    expect((await write({ ...save, emblem }, null)).status).toBe(200);
    expect((await read()).body.cloud.save).toEqual(save);
  });

  it('drops the emblem, never the save, when both do not fit', async () => {
    const save = playConquest(1, { turns: 1 });
    const { log } = save.game;
    const entry = JSON.stringify(log[0]).length + 1;
    const room = CONQUEST_SAVE_MAX_BYTES - JSON.stringify(save).length - 10_000;
    const long = {
      ...save,
      game: { ...save.game, log: [...log, ...Array(Math.floor(room / entry)).fill(log[0])] },
    };
    const emblem = { kind: 'picture', src: `data:image/jpeg;base64,/9j/${'A'.repeat(20_000)}` };
    expect((await write({ ...long, emblem }, null)).status).toBe(200);
    expect((await read()).body.cloud.save).toEqual(JSON.parse(JSON.stringify(long)));
  });

  it('rate limits each account', async () => {
    for (let i = 0; i < USER_LIMITS['conquest-save']; i++) expect((await read()).status).toBe(200);
    expect((await read()).status).toBe(429);
    expect((await read(BOB)).status).toBe(200);
  });
});

describe('conquest ranking', () => {
  it('scores the game the server replays and ignores anything else the client claims', async () => {
    const { game, body } = await finishedGame();
    const saved = await submit({ ...body, score: 999_999, seed: 7 });
    expect(saved).toMatchObject({ status: 200, body: { score: game.score } });
    const entries = (await board()).body;
    expect(entries).toEqual([
      expect.objectContaining({
        username: 'jugador_alice',
        score: game.score,
        turns: game.turn,
        war_mode: false,
      }),
    ]);
    expect(JSON.stringify(entries)).not.toMatch(/example\.test|moves|seed/);
  });

  it('counts a finished game once', async () => {
    const { body } = await finishedGame();
    const first = await submit(body);
    expect(await submit(body)).toEqual({ status: 200, body: { ...first.body, duplicate: true } });
    expect(await count('conquest_runs')).toBe(1);
  });

  it('refuses a second, different ending for the same ticket', async () => {
    const { ticketId, seed } = (await start()).body;
    const calm = playConquest(seed).record;
    const war = playConquest(seed, { options: { playerName: 'Ana', home: '14', warMode: true } }).record;
    expect((await submit({ ...calm, ticketId })).status).toBe(200);
    expect((await submit({ ...war, ticketId })).status).toBe(409);
    expect(await count('conquest_runs')).toBe(1);
  });

  it('refuses unfinished, illegal and malformed games', async () => {
    const { body } = await finishedGame();
    expect((await submit({ ...body, moves: body.moves.slice(0, -1) })).status).toBe(422);
    expect((await submit({ ...body, moves: [{ type: 'run_for_office' }, ...body.moves] })).status).toBe(422);
    expect((await submit({ ...body, moves: [{ type: 'win' }] })).status).toBe(400);
    expect((await submit({ ...body, setup: { ...body.setup, home: '99' } })).status).toBe(400);
    expect((await submit({ ...body, setup: { ...body.setup, startAs: 'voter' } })).status).toBe(400);
    expect((await submit({ ...body, ticketId: null })).status).toBe(400);
    expect(await count('conquest_runs')).toBe(0);
  });

  it('refuses games played under other rules, and says so', async () => {
    const { body } = await finishedGame();
    const { rules: _rules, ...fromOldVersion } = body;
    for (const old of [fromOldVersion, { ...body, rules: 1 }])
      expect(await submit(old)).toEqual({ status: 422, body: { error: 'Outdated rules' } });
    expect(await count('conquest_runs')).toBe(0);
  });

  it('needs a live ticket of the same account', async () => {
    const { body } = await finishedGame();
    expect((await submit(body, null)).status).toBe(401);
    expect((await submit(body, GUEST)).status).toBe(403);
    expect((await submit(body, BOB)).status).toBe(403);
    expect((await start(GUEST)).status).toBe(403);
    await db
      .prepare('update conquest_tickets set created_at = ?1')
      .bind(new Date(Date.now() - (CONQUEST_TICKET_DAYS + 1) * DAY_MS).toISOString())
      .run();
    expect((await submit(body)).status).toBe(403);
  });

  it('checks access to paid scenarios on the server', async () => {
    const setup = {
      home: '14',
      warMode: false,
      scenarioId: 'convertibilidad',
      startAs: 'president',
    } as const;
    const { body } = await finishedGame(ALICE, setup);
    expect((await submit(body)).status).toBe(403);
    await db
      .prepare(
        `insert into user_entitlements (id, user_id, entitlement) values ('e1', 'alice', 'mode_historical')`,
      )
      .run();
    expect((await submit(body)).status).toBe(200);
    expect((await board()).body).toEqual([]);
    expect((await board('?start=president')).body).toEqual([
      expect.objectContaining({ scenario_id: 'convertibilidad', best_office: 'presidente' }),
    ]);
  });

  it('caps the tickets of one day', async () => {
    const insert = db.prepare(
      'insert into conquest_tickets (id, user_id, seed, created_at) values (?1, ?2, 1, ?3)',
    );
    for (let i = 0; i < 20; i++) await insert.bind(`t${i}`, 'alice', new Date().toISOString()).run();
    expect((await start()).status).toBe(429);
    expect((await start(BOB)).status).toBe(200);
  });

  it('orders by score through the index, without sorting the table', async () => {
    await insertRun('alice', 'civilian', 10);
    await insertRun('bob', 'civilian', 30);
    await insertRun('bob', 'president', 90);
    const scores = (await board('?start=civilian')).body.map((row: { score: number }) => row.score);
    expect(scores).toEqual([30, 10]);
    expect((await board('?start=king')).status).toBe(400);
    const { results } = await db
      .prepare(`explain query plan ${CONQUEST_LEADERBOARD_SQL}`)
      .bind(100, 'civilian')
      .all<{ detail: string }>();
    const plan = results.map((row) => row.detail).join('\n');
    expect(plan).toContain('conquest_runs_board_idx');
    expect(plan).not.toContain('TEMP B-TREE');
  });
});

describe('conquest data lifetime', () => {
  it('disappears with the account', async () => {
    const { body } = await finishedGame();
    await submit(body);
    await write(playConquest(1, { turns: 1 }), null);
    await db.prepare(`delete from "user" where id = 'alice'`).run();
    for (const table of ['conquest_games', 'conquest_tickets', 'conquest_runs'])
      expect(await count(table)).toBe(0);
  });

  it('drops expired tickets and keeps the ranked games they paid for', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { body } = await finishedGame();
    await submit(body);
    await cleanupStaleRows(db);
    expect(await count('conquest_tickets')).toBe(1);
    await cleanupStaleRows(db, Date.now() + (CONQUEST_TICKET_DAYS + 1) * DAY_MS);
    expect(await count('conquest_tickets')).toBe(0);
    expect(await count('conquest_runs')).toBe(1);
  });
});
