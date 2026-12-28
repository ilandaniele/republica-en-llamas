import { beforeEach, describe, expect, it } from 'vitest';
import type { Auth } from '../auth.js';
import type { RouteContext } from '../context.js';
import type { Env } from '../env.js';
import { errorResponse } from '../http.js';
import { generateCode, hashCode, normalizeCode } from '../redeemCode.js';
import { redeemCode } from '../routes/redeem.js';
import { createTestDb } from './d1.js';

let db: D1Database;

function context(code: unknown, userId: string | null, isAnonymous = false): RouteContext {
  const session = userId ? { user: { id: userId, isAnonymous }, session: { id: 'session-1' } } : null;
  const auth = { api: { getSession: async () => session } } as unknown as Auth;
  const request = new Request('https://game.test/api/redeem', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  const env = { DB: db, WEB_URL: 'https://game.test' } as unknown as Env;
  return { env, request, url: new URL(request.url), auth };
}

async function redeem(code: unknown, userId: string | null = 'u1', isAnonymous = false) {
  try {
    return await redeemCode(context(code, userId, isAnonymous));
  } catch (error) {
    return errorResponse(error);
  }
}

async function addUser(id: string): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
       values (?1, 'Test', ?2, 0, ?3, ?3, 0)`,
    )
    .bind(id, `${id}@example.test`, now)
    .run();
}

async function addCode(entitlement: string): Promise<string> {
  const code = generateCode();
  await db
    .prepare("insert into redeem_codes (code_hash, entitlement, batch) values (?1, ?2, 'test')")
    .bind(await hashCode(normalizeCode(code)!), entitlement)
    .run();
  return code;
}

async function owned(userId: string): Promise<string[]> {
  const { results } = await db
    .prepare('select entitlement from user_entitlements where user_id = ?1')
    .bind(userId)
    .all<{ entitlement: string }>();
  return results.map((row) => row.entitlement);
}

beforeEach(async () => {
  db = createTestDb();
  await addUser('u1');
  await addUser('u2');
});

describe('redeem codes', () => {
  it('formats codes and normalizes what players type', () => {
    const code = generateCode();
    expect(code).toMatch(/^RLL(-[A-HJ-NP-Z2-9]{4}){3}$/);
    expect(normalizeCode(` ${code.toLowerCase().replaceAll('-', ' ')} `)).toBe(normalizeCode(code));
    expect(normalizeCode('RLL-0000-1111-OOOO')).toBeNull();
    expect(normalizeCode('short')).toBeNull();
  });

  it('grants the entitlement once and marks the code used', async () => {
    const code = await addCode('presidents_pack');
    const response = await redeem(code);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ entitlement: 'presidents_pack' });
    expect(await owned('u1')).toEqual(['presidents_pack']);

    expect((await redeem(code, 'u2')).status).toBe(400);
    expect(await owned('u2')).toEqual([]);
  });

  it('rejects unknown and malformed codes', async () => {
    expect((await redeem('RLL-ABCD-EFGH-JKLM')).status).toBe(400);
    expect((await redeem(42)).status).toBe(400);
    expect(await owned('u1')).toEqual([]);
  });

  it('keeps the code unused when the player already owns the content', async () => {
    const first = await addCode('full_access');
    const second = await addCode('presidents_pack');
    expect((await redeem(first)).status).toBe(200);
    expect((await redeem(second)).status).toBe(400);
    expect((await redeem(second, 'u2')).status).toBe(200);
  });

  it('requires a registered account', async () => {
    const code = await addCode('presidents_pack');
    expect((await redeem(code, null)).status).toBe(401);
    expect((await redeem(code, 'u1', true)).status).toBe(403);
  });

  it('rate limits guessing', async () => {
    const statuses = [];
    for (let attempt = 0; attempt < 7; attempt++) statuses.push((await redeem('RLL-ABCD-EFGH-JKLM')).status);
    expect(statuses).toContain(429);
  });
});
