import { beforeEach, describe, expect, it } from 'vitest';
import type { Auth } from '../auth.js';
import type { RouteContext } from '../context.js';
import type { Env } from '../env.js';
import { errorResponse } from '../http.js';
import { hashPassword, verifyPassword } from '../password.js';
import { createRecoveryCode, getRecoveryCode, recoverPassword } from '../routes/recovery.js';
import { createTestDb } from './d1.js';

let db: D1Database;
let oldHash: string;
const NEW_PASSWORD = 'una-clave-nueva-larga';

function context(path: string, method: string, body: unknown, userId: string | null): RouteContext {
  const session = userId ? { user: { id: userId, isAnonymous: false }, session: { id: 'session-1' } } : null;
  const auth = { api: { getSession: async () => session } } as unknown as Auth;
  const request = new Request(`https://game.test/api/${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const env = { DB: db, WEB_URL: 'https://game.test' } as unknown as Env;
  return { env, request, url: new URL(request.url), auth };
}

async function call(handler: (ctx: RouteContext) => Promise<Response>, ctx: RouteContext) {
  try {
    return await handler(ctx);
  } catch (error) {
    return errorResponse(error);
  }
}

const status = (userId: string) => call(getRecoveryCode, context('recovery-code', 'GET', undefined, userId));
const OLD_PASSWORD = 'la-de-siempre';
const create = (userId: string, proof: string | undefined = OLD_PASSWORD) =>
  call(createRecoveryCode, context('recovery-code', 'POST', { proof }, userId));
const recover = (body: unknown) => call(recoverPassword, context('recover-password', 'POST', body, null));

async function addUser(id: string, withPassword: boolean): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
       values (?1, 'Test', ?2, 0, ?3, ?3, 0)`,
    )
    .bind(id, `${id}@example.test`, now)
    .run();
  await db
    .prepare(
      `insert into account (id, accountId, providerId, userId, password, createdAt, updatedAt)
       values (?1, ?2, ?3, ?2, ?4, ?5, ?5)`,
    )
    .bind(`acc-${id}`, id, withPassword ? 'credential' : 'google', withPassword ? oldHash : null, now)
    .run();
  await db
    .prepare(
      `insert into session (id, expiresAt, token, createdAt, updatedAt, userId) values (?1, ?2, ?1, ?2, ?2, ?3)`,
    )
    .bind(`s-${id}`, now, id)
    .run();
}

async function storedHash(userId: string): Promise<string> {
  const row = await db
    .prepare(`select password from account where userId = ?1 and providerId = 'credential'`)
    .bind(userId)
    .first<{ password: string }>();
  return row!.password;
}

async function issueCode(userId = 'u1'): Promise<string> {
  return ((await (await create(userId)).json()) as { code: string }).code;
}

beforeEach(async () => {
  db = createTestDb();
  oldHash = await hashPassword(OLD_PASSWORD);
  await addUser('u1', true);
  await addUser('u2', true);
  await addUser('g1', false);
});

describe('recovery codes', () => {
  it('issues a code once per request and reports when it was made', async () => {
    expect(await (await status('u1')).json()).toEqual({ createdAt: null, hasPassword: true });
    const code = await issueCode();
    expect(code).toMatch(/^REC(-[A-HJ-NP-Z2-9]{4}){5}$/);
    const after = (await (await status('u1')).json()) as { createdAt: string | null };
    expect(after.createdAt).toEqual(expect.any(String));
  });

  it('asks for the password: an open session is not enough to take the account', async () => {
    expect((await create('u1', 'otra-cualquiera')).status).toBe(403);
    expect((await create('u1', '')).status).toBe(400);
    expect(await (await status('u1')).json()).toMatchObject({ createdAt: null });
  });

  it('refuses a code to accounts without a password', async () => {
    expect((await create('g1')).status).toBe(400);
  });

  it('changes the password, ends every session and spends the code', async () => {
    const code = await issueCode();
    const response = await recover({
      email: 'U1@example.test ',
      code: code.toLowerCase(),
      password: NEW_PASSWORD,
    });
    expect(response.status).toBe(200);
    expect(await verifyPassword({ hash: await storedHash('u1'), password: NEW_PASSWORD })).toBe(true);
    const sessions = await db.prepare('select id from session where userId = ?1').bind('u1').all();
    expect(sessions.results).toHaveLength(0);
    expect((await recover({ email: 'u1@example.test', code, password: NEW_PASSWORD })).status).toBe(400);
  });

  it('keeps the code when the new password could not be saved', async () => {
    const code = await issueCode();
    const { batch } = db;
    db.batch = async () => {
      throw new Error('D1 is down');
    };
    await recover({ email: 'u1@example.test', code, password: NEW_PASSWORD }).catch(() => null);
    db.batch = batch;
    expect(await storedHash('u1')).toBe(oldHash);
    expect((await recover({ email: 'u1@example.test', code, password: NEW_PASSWORD })).status).toBe(200);
  });

  it("rejects another account's code, a wrong code and a short password", async () => {
    const code = await issueCode('u1');
    expect((await recover({ email: 'u2@example.test', code, password: NEW_PASSWORD })).status).toBe(400);
    expect(
      (await recover({ email: 'u1@example.test', code: 'REC-AAAA', password: NEW_PASSWORD })).status,
    ).toBe(400);
    expect((await recover({ email: 'u1@example.test', code, password: 'corta' })).status).toBe(400);
    expect(await storedHash('u1')).toBe(oldHash);
    expect((await recover({ email: 'u1@example.test', code, password: NEW_PASSWORD })).status).toBe(200);
  });

  it('replaces the old code when a new one is issued', async () => {
    const first = await issueCode();
    await issueCode();
    expect((await recover({ email: 'u1@example.test', code: first, password: NEW_PASSWORD })).status).toBe(
      400,
    );
  });
});
