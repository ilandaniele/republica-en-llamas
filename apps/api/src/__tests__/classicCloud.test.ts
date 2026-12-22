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
    api: { getSession: async () => player && { user: { isAnonymous: false, ...player } } },
  } as unknown as Auth;
  const env = { DB: db, WEB_URL } as unknown as Env;
  const response = await handler({ env, request, url: new URL(request.url), auth }).catch(errorResponse);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { status: response.status, body: (await response.json()) as any };
}

const read = (player: Player = ALICE) => call(getClassicSave, player);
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

async function countSaves(): Promise<number> {
  const row = await db.prepare('select count(*) as n from classic_saves').first<{ n: number }>();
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

  it('keeps one save per account, each seen only by its owner', async () => {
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

describe('classic_saves table', () => {
  it('caps the size of a save', async () => {
    const insert = (length: number) =>
      db
        .prepare(
          `insert into classic_saves (user_id, revision, save, updated_at) values ('alice', 'r', ?1, '')`,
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
