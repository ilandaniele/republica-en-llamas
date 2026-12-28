import { beforeEach, describe, expect, it } from 'vitest';
import type { Auth } from '../auth.js';
import type { RouteContext } from '../context.js';
import type { Env } from '../env.js';
import { errorResponse } from '../http.js';
import { USER_LIMITS } from '../rateLimit.js';
import {
  CLASSIC_SAVE_BODY_BYTES,
  deleteClassicSave,
  getClassicSave,
  putClassicSave,
} from '../routes/classicSaves.js';
import { createTestDb } from './d1.js';

const WEB_URL = 'https://game.test';
const PAST = 'b1f8e0d2-0000-4000-8000-000000000000';

type Handler = (ctx: RouteContext) => Promise<Response>;
type Player = { id: string; isAnonymous?: boolean } | null;

const ALICE: Player = { id: 'alice' };
const BOB: Player = { id: 'bob' };
const GUEST: Player = { id: 'guest', isAnonymous: true };

let db: D1Database;

async function call(handler: Handler, player: Player, method = 'GET', body?: unknown, query = '') {
  const request = new Request(`${WEB_URL}/api/classic/save${query}`, {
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

const read = (player: Player = ALICE) => call(getClassicSave, player);
const readMode = (mode: string, player: Player = ALICE) =>
  call(getClassicSave, player, 'GET', undefined, `?mode=${mode}`);
const write = (save: unknown, baseRevision: string | null, player: Player = ALICE) =>
  call(putClassicSave, player, 'PUT', { save, baseRevision });
const remove = (revision: string, player: Player = ALICE) =>
  call(deleteClassicSave, player, 'DELETE', undefined, `?${new URLSearchParams({ revision }).toString()}`);

const run = (turns: number, seed = 1) => ({
  version: 1,
  config: { seed, difficulty: 'normal', scenarioId: null, crisisExpress: false },
  ticketId: 'ticket-1',
  isCounterfactual: false,
  decisions: Array.from({ length: turns }, (_, turn) => ({ kind: 'timeout', cardId: `card_${turn}` })),
});

const career = (turns: number, seed = 2) => {
  const save = run(turns, seed);
  return { ...save, config: { ...save.config, careerStart: 'mayor' } };
};

/** What the Worker before run_saves does: one slot per account, whatever the mode. */
async function writeAsPreviousWorker(save: unknown, revision: string, updatedAt: string, userId = 'alice') {
  await db
    .prepare(
      `insert into classic_saves (user_id, revision, save, updated_at) values (?1, ?2, ?3, ?4)
       on conflict (user_id) do update set
         revision = excluded.revision, save = excluded.save, updated_at = excluded.updated_at`,
    )
    .bind(userId, revision, JSON.stringify(save), updatedAt)
    .run();
}

async function countSaves(): Promise<number> {
  const row = await db.prepare('select count(*) as n from run_saves').first<{ n: number }>();
  return row!.n;
}

beforeEach(async () => {
  db = createTestDb();
  const now = new Date().toISOString();
  for (const id of ['alice', 'bob', 'guest'])
    await db
      .prepare(
        `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
         values (?1, 'Test', ?2, 0, ?3, ?3, ?4)`,
      )
      .bind(id, `${id}@example.test`, now, id === 'guest' ? 1 : 0)
      .run();
});

describe('classic cloud save', () => {
  it.each([
    [null, 401],
    [GUEST, 403],
  ] as const)('is only for signed-in accounts %#', async (player, status) => {
    expect((await read(player)).status).toBe(status);
    expect((await write(run(1), null, player)).status).toBe(status);
    expect((await remove(PAST, player)).status).toBe(status);
    expect(await countSaves()).toBe(0);
  });

  it('keeps one save per mode, each seen only by its owner', async () => {
    const first = await write(run(1), null);
    const second = await write({ ...run(2), score: 999 }, first.body.revision);
    expect(second.status).toBe(200);
    expect((await read()).body.cloud).toMatchObject({ save: run(2), revision: second.body.revision });
    expect((await read()).body.cloud.save).not.toHaveProperty('score');
    expect((await read(BOB)).body).toEqual({ cloud: null });
    expect(await countSaves()).toBe(1);
  });

  it('never overwrites or deletes a save the client has not seen', async () => {
    const { revision } = (await write(run(2), null)).body;
    for (const stale of [null, PAST]) expect((await write(run(1, 2), stale)).status).toBe(409);
    expect((await remove(PAST)).status).toBe(409);
    expect((await remove(revision, BOB)).status).toBe(409);
    expect((await read()).body.cloud).toMatchObject({ save: run(2), revision });

    expect((await remove(revision)).status).toBe(200);
    expect((await write(run(3), revision)).status).toBe(409);
    expect(await countSaves()).toBe(0);
  });

  it('refuses malformed and oversized saves', async () => {
    expect((await write({ ...run(1), version: 2 }, null)).status).toBe(400);
    expect((await write(null, null)).status).toBe(400);
    expect((await write(run(1), 'latest')).status).toBe(400);
    expect((await remove("' or 1=1 --")).status).toBe(400);
    expect((await write({ ...run(1), pad: 'x'.repeat(CLASSIC_SAVE_BODY_BYTES) }, null)).status).toBe(413);
    expect(await countSaves()).toBe(0);
  });

  it('rate limits each account', async () => {
    for (let i = 0; i < USER_LIMITS['classic-save']; i++) expect((await read()).status).toBe(200);
    expect((await read()).status).toBe(429);
    expect((await read(BOB)).status).toBe(200);
  });
});

describe('a slot for each mode', () => {
  it('files each run by its content, without touching the other mode', async () => {
    const classic = (await write(run(2), null)).body.revision;
    const mayor = (await write(career(3), null)).body.revision;
    expect((await readMode('classic')).body.cloud).toMatchObject({ save: run(2), revision: classic });
    expect((await readMode('career')).body.cloud).toMatchObject({ save: career(3), revision: mayor });
    expect((await readMode('conquest')).status).toBe(400);

    expect((await write(career(4), null)).status).toBe(409);
    expect((await write(career(4), classic)).status).toBe(409);
    expect((await remove(mayor)).status).toBe(200);
    expect((await readMode('career')).body.cloud).toBeNull();
    expect((await readMode('classic')).body.cloud).toMatchObject({ revision: classic });
  });

  it('still serves a tab from before, which knows a single run', async () => {
    const { revision } = (await write(run(2), null)).body;
    const replaced = await write(career(0), revision);
    expect(replaced.status).toBe(200);
    await db.prepare(`update run_saves set updated_at = '2000' where mode = 'classic'`).run();
    expect((await read()).body.cloud).toMatchObject({ save: career(0), revision: replaced.body.revision });
    expect((await readMode('classic')).body.cloud).toMatchObject({ save: run(2) });
    expect((await remove(replaced.body.revision)).status).toBe(200);
  });
});

describe('saves of the previous Worker', () => {
  const REVISION = 'c0000000-0000-4000-8000-000000000001';
  const LATER = 'c0000000-0000-4000-8000-000000000002';

  it.each([
    ['classic', 'career', run(4)],
    ['career', 'classic', career(4)],
  ])('land in the %s slot with their revision', async (mode, other, save) => {
    await writeAsPreviousWorker(save, REVISION, '2020-01-01T00:00:00.000Z');
    await writeAsPreviousWorker(run(9), LATER, '2020-01-01T00:00:00.000Z', 'bob');
    expect((await readMode(other)).body.cloud).toBeNull();
    expect((await readMode(mode)).body.cloud).toMatchObject({ save, revision: REVISION });
    expect(await countSaves()).toBe(1);
    expect((await write(save, REVISION)).status).toBe(200);
  });

  it('do not come back once the run is over', async () => {
    await writeAsPreviousWorker(run(4), REVISION, '2020-01-01T00:00:00.000Z');
    await read();
    expect((await remove(REVISION)).status).toBe(200);
    expect((await read()).body.cloud).toBeNull();
  });

  it('written while the deploy ends replace an older run of their mode only', async () => {
    await writeAsPreviousWorker(run(1), REVISION, '2020-01-01T00:00:00.000Z');
    await read();
    await writeAsPreviousWorker(run(2), LATER, '2020-01-01T00:01:00.000Z');
    expect((await readMode('classic')).body.cloud).toMatchObject({ save: run(2), revision: LATER });

    const newest = (await write(run(3), LATER)).body.revision;
    await writeAsPreviousWorker(run(9), REVISION, '2020-01-01T00:02:00.000Z');
    expect((await readMode('classic')).body.cloud).toMatchObject({ save: run(3), revision: newest });
  });
});

describe('run_saves table', () => {
  it('caps the size of a save', async () => {
    const insert = (length: number) =>
      db
        .prepare(
          `insert into run_saves (user_id, mode, revision, save, updated_at)
           values ('alice', 'classic', 'r', ?1, '')`,
        )
        .bind('x'.repeat(length))
        .run();
    await expect(insert(32_769)).rejects.toThrow(/CHECK/);
    await insert(32_768);
    expect(await countSaves()).toBe(1);
  });

  it('disappears with the account', async () => {
    await write(run(1), null);
    await write(run(1), null, BOB);
    await db.prepare(`delete from "user" where id = 'alice'`).run();
    expect(await countSaves()).toBe(1);
    expect((await read(BOB)).body.cloud).not.toBeNull();
  });
});
