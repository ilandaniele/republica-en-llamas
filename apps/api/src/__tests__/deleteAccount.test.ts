import { beforeEach, describe, expect, it } from 'vitest';
import type { Auth } from '../auth.js';
import type { RouteContext } from '../context.js';
import type { Env } from '../env.js';
import { errorResponse } from '../http.js';
import { hashPassword } from '../password.js';
import { hashCode, normalizeCode } from '../redeemCode.js';
import { deleteAccount } from '../routes/account.js';
import { redeemCode } from '../routes/redeem.js';
import { createTestDb } from './d1.js';

const PASSWORD = 'una-clave-larga-de-prueba';
const OWNED_TABLES = [
  'account',
  'session',
  'profiles',
  'game_runs',
  'run_tickets',
  'user_entitlements',
  'recovery_codes',
  'guest_links',
  'classic_saves',
  'run_saves',
  'conquest_saves',
  'conquest_games',
  'conquest_tickets',
  'conquest_runs',
  'conquest_stories',
  'conquest_online_results',
];
let db: D1Database;

function context(body: unknown, user: { id: string; isAnonymous?: boolean } | null): RouteContext {
  const auth = {
    api: { getSession: async () => (user ? { user, session: { id: 'session-1' } } : null) },
  } as unknown as Auth;
  const request = new Request('https://game.test/api/account', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { env: { DB: db } as unknown as Env, request, url: new URL(request.url), auth };
}

const call = (handler: (ctx: RouteContext) => Promise<Response>, ctx: RouteContext) =>
  handler(ctx).catch(errorResponse);
const remove = (proof: unknown, id = 'u1') => call(deleteAccount, context({ proof }, { id }));
const run = (sql: string, ...params: unknown[]) =>
  db
    .prepare(sql)
    .bind(...params)
    .run();

async function count(table: string, column: string, id: string): Promise<number> {
  const row = await db
    .prepare(`select count(*) as total from "${table}" where "${column}" = ?1`)
    .bind(id)
    .first<{ total: number }>();
  return row!.total;
}

const ownerColumn = (table: string) =>
  ({ account: 'userId', session: 'userId', profiles: 'id' })[table] ?? 'user_id';

async function addUser(id: string, password: string | null): Promise<void> {
  const now = '2026-12-22T00:00:00.000Z';
  await run(
    `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
     values (?1, 'Test', ?2, 0, ?3, ?3, 0)`,
    id,
    `${id}@example.test`,
    now,
  );
  await run(
    `insert into account (id, accountId, providerId, userId, password, createdAt, updatedAt)
     values (?1, ?1, ?2, ?1, ?3, ?4, ?4)`,
    id,
    password ? 'credential' : 'google',
    password && (await hashPassword(password)),
    now,
  );
  await run(
    `insert into session (id, expiresAt, token, createdAt, updatedAt, userId) values (?1, ?2, ?1, ?2, ?2, ?1)`,
    id,
    now,
  );
  await run('insert into profiles (id, username, username_key) values (?1, ?1, ?1)', id);
  await run(
    `insert into game_runs (id, user_id, difficulty, seed, decisions, decisions_hash) values (?1, ?1, 'easy', 1, '[]', 'h')`,
    id,
  );
  await run('insert into run_tickets (id, user_id, seed, created_at) values (?1, ?1, 1, ?2)', id, now);
  await run(`insert into user_entitlements (id, user_id, entitlement) values (?1, ?1, 'full_access')`, id);
  await run(`insert into recovery_codes (user_id, code_hash) values (?1, 'h')`, id);
  await run(`insert into guest_links (guest_id, user_id, linked_at) values ('guest-' || ?1, ?1, '')`, id);
  for (const table of ['classic_saves', 'conquest_saves'])
    await run(
      `insert into ${table} (user_id, revision, save, updated_at) values (?1, 'r', '{}', ?2)`,
      id,
      now,
    );
  await run(
    `insert into conquest_games (user_id, seed, revision, save, updated_at) values (?1, 1, 'r', '{}', ?2)`,
    id,
    now,
  );
  await run(
    `insert into run_saves (user_id, mode, revision, save, updated_at) values (?1, 'classic', 'r', '{}', ?2)`,
    id,
    now,
  );
  await run(
    `insert into conquest_stories (id, user_id, ticket_id, seed, cast_group, home, war_mode, score, turns, status,
       best_office, moves, moves_hash, created_at)
     values (?1, ?1, ?1, 1, 'civilian', '14', 0, 1, 1, 'dead', 'civilian', '[]', 'h', ?2)`,
    id,
    now,
  );
  await run('insert into conquest_tickets (id, user_id, seed, created_at) values (?1, ?1, 1, ?2)', id, now);
  await run(
    `insert into conquest_runs (id, user_id, ticket_id, seed, home, war_mode, start_as, score, turns, status,
       best_office, moves, moves_hash, created_at)
     values (?1, ?1, ?1, 1, 'caba', 0, 'civilian', 1, 1, 'won', 'none', '[]', 'h', ?2)`,
    id,
    now,
  );
  await run(
    `insert into conquest_online_results (room, user_id, lineup, won, score, played_on)
     values ('ROOM', ?1, 'h', 1, 1, '2026-12-22')`,
    id,
  );
}

beforeEach(async () => {
  db = createTestDb();
  await addUser('u1', PASSWORD);
  await addUser('u2', PASSWORD);
  await addUser('g1', null);
});

describe('deleting an account', () => {
  it('covers every table that belongs to a user', async () => {
    const { results } = await db
      .prepare(`select name, sql from sqlite_master where type = 'table'`)
      .all<{ name: string; sql: string }>();
    const owned = results.filter(({ sql }) => /references "user"[^,]*on delete cascade/i.test(sql));
    expect(owned.map(({ name }) => name).sort()).toEqual([...OWNED_TABLES].sort());
  });

  it('removes everything of that user and nothing of the others', async () => {
    expect((await remove(PASSWORD)).status).toBe(200);
    expect(await count('user', 'id', 'u1')).toBe(0);
    for (const table of OWNED_TABLES) {
      expect(await count(table, ownerColumn(table), 'u1'), table).toBe(0);
      expect(await count(table, ownerColumn(table), 'u2'), table).toBe(1);
    }
  });

  it('keeps the account when the password is wrong, missing or is only the email', async () => {
    expect((await remove('otra-clave')).status).toBe(403);
    expect((await remove('u1@example.test')).status).toBe(403);
    expect((await remove(undefined)).status).toBe(400);
    expect(await count('user', 'id', 'u1')).toBe(1);
  });

  it('lets a Google account confirm by typing its own email', async () => {
    expect((await remove('u1@example.test', 'g1')).status).toBe(403);
    expect((await remove(' G1@example.test ', 'g1')).status).toBe(200);
    expect(await count('user', 'id', 'g1')).toBe(0);
  });

  it('refuses visitors and guests', async () => {
    expect((await call(deleteAccount, context({ proof: PASSWORD }, null))).status).toBe(401);
    const guest = context({ proof: PASSWORD }, { id: 'u1', isAnonymous: true });
    expect((await call(deleteAccount, guest)).status).toBe(403);
  });

  it('frees the redeemed code, unless the purchase was refunded', async () => {
    const codes = ['RLL-AAAA-BBBB-CCCC', 'RLL-DDDD-EEEE-FFFF'];
    for (const [index, code] of codes.entries())
      await run(
        `insert into redeem_codes (code_hash, entitlement, batch, redeemed_by, redeemed_at, revoked_at)
         values (?1, 'full_access', 'test', 'u1', '2026-12-22', ?2)`,
        await hashCode(normalizeCode(code)!),
        index === 0 ? null : '2026-12-22',
      );
    await run(`delete from user_entitlements where user_id = 'u2'`);
    const redeem = (code: string) => call(redeemCode, context({ code }, { id: 'u2' }));
    expect((await redeem(codes[0]!)).status).toBe(400);
    await remove(PASSWORD);
    expect((await redeem(codes[1]!)).status).toBe(400);
    expect((await redeem(codes[0]!)).status).toBe(200);
  });
});
