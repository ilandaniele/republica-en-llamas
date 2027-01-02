import { beforeEach, describe, expect, it } from 'vitest';
import type { Auth } from '../auth.js';
import type { RouteContext } from '../context.js';
import type { Env } from '../env.js';
import { errorResponse } from '../http.js';
import { GAME_PRODUCT_ID, emailHash, orderCode } from '../impultienda.js';
import { enforceDailyLimit } from '../rateLimit.js';
import { claimCode, impultiendaWebhook } from '../routes/store.js';
import { requestWithdrawal, withdrawalsPending } from '../routes/withdrawal.js';
import { redeemCode } from '../routes/redeem.js';
import { createTestDb } from './d1.js';

const SECRET = 'test-webhook-secret';
let db: D1Database;

function context(request: Request, userId: string | null = null): RouteContext {
  const session = userId ? { user: { id: userId, isAnonymous: false }, session: { id: 'session-1' } } : null;
  const auth = { api: { getSession: async () => session } } as unknown as Auth;
  const env = { DB: db, WEB_URL: 'https://game.test', IMPULTIENDA_WEBHOOK_SECRET: SECRET } as unknown as Env;
  return { env, request, url: new URL(request.url), auth };
}

async function sign(timestamp: string, body: string, secret = SECRET): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${body}`));
  return Array.from(new Uint8Array(mac), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function event(
  name: string,
  orderId = 'ord-1',
  extra: Record<string, unknown> = {},
  productId = GAME_PRODUCT_ID,
) {
  return {
    event: name,
    ...extra,
    data: {
      order_id: orderId,
      order_number: 1042,
      customer: { email: 'Buyer@Example.test ' },
      items: [{ product_id: productId }],
    },
  };
}

async function webhook(payload: unknown, secret = SECRET): Promise<Response> {
  const body = JSON.stringify(payload);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const request = new Request('https://game.test/api/webhooks/impultienda', {
    method: 'POST',
    headers: {
      'X-Impultienda-Timestamp': timestamp,
      'X-Impultienda-Signature': await sign(timestamp, body, secret),
    },
    body,
  });
  try {
    return await impultiendaWebhook(context(request));
  } catch (error) {
    return errorResponse(error);
  }
}

function orderRequest(path: string, email: string, orderNumber: string): RouteContext {
  const request = new Request(`https://game.test/api/store/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ email, order_number: orderNumber }).toString(),
  });
  return context(request);
}

const claim = (email: string, orderNumber: string) => claimCode(orderRequest('claim', email, orderNumber));
const withdraw = (email = 'buyer@example.test', orderNumber = '#1042') =>
  requestWithdrawal(orderRequest('withdraw', email, orderNumber));

async function pending(): Promise<unknown> {
  const url = 'https://game.test/api/store/withdrawals-pending';
  return (await withdrawalsPending(context(new Request(url)))).json();
}

async function purchasedDaysAgo(days: number): Promise<void> {
  const date = new Date(Date.now() - days * 86_400_000).toISOString();
  await db.prepare('update store_orders set created_at = ?1').bind(date).run();
}

async function redeem(code: string, userId: string): Promise<Response> {
  const request = new Request('https://game.test/api/redeem', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  try {
    return await redeemCode(context(request, userId));
  } catch (error) {
    return errorResponse(error);
  }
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
  const now = new Date().toISOString();
  await db
    .prepare(
      `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
       values ('u1', 'Test', 'u1@example.test', 0, ?1, ?1, 0)`,
    )
    .bind(now)
    .run();
});

describe('impultienda store delivery', () => {
  it('rejects unsigned or wrongly signed webhooks', async () => {
    expect((await webhook(event('order.approved'), 'other-secret')).status).toBe(401);
  });

  it('issues a code on approval that the buyer claims and redeems once', async () => {
    expect(await (await webhook(event('order.approved'))).json()).toEqual({ ok: true, issued: true });
    expect((await webhook(event('order.approved'))).status).toBe(200);

    const page = await (await claim('buyer@example.test', '#1042')).text();
    const code = await orderCode(SECRET, 'ord-1');
    expect(page).toContain(code);

    expect((await redeem(code, 'u1')).status).toBe(200);
    expect(await owned('u1')).toEqual(['full_access']);
    expect((await redeem(code, 'u1')).status).toBe(400);
  });

  it('stops whoever tries order numbers for one email all day long', async () => {
    await webhook(event('order.approved'));
    const hash = await emailHash('buyer@example.test');
    for (let tries = 0; tries < 20; tries++) await enforceDailyLimit(db, hash, 'store-order');
    await expect(claim('buyer@example.test', '1042')).rejects.toMatchObject({ status: 429 });
    await expect(withdraw()).rejects.toMatchObject({ status: 429 });
    expect((await claim('other@example.test', '1042')).status).toBe(404);
  });

  it('does not reveal codes for a wrong email or invalid input', async () => {
    await webhook(event('order.approved'));
    expect((await claim('other@example.test', '1042')).status).toBe(404);
    expect((await claim('not-an-email', '1042')).status).toBe(400);
  });

  it('ignores test orders', async () => {
    expect(await (await webhook(event('order.approved', 'TEST-1'))).json()).toEqual({ ok: true, test: true });
    expect(await (await webhook(event('order.approved', 'ord-2', { test: true }))).json()).toEqual({
      ok: true,
      test: true,
    });
    expect((await claim('buyer@example.test', '1042')).status).toBe(404);
  });

  it('ignores orders from other stores of the same account', async () => {
    const response = await webhook(event('order.approved', 'ord-3', {}, 'other-product'));
    expect(await response.json()).toEqual({ ok: true, ignored: true });
    expect((await claim('buyer@example.test', '1042')).status).toBe(404);
  });

  it('revokes the code and the granted access on refund', async () => {
    await webhook(event('order.approved'));
    const code = await orderCode(SECRET, 'ord-1');
    await redeem(code, 'u1');
    expect((await webhook(event('order.refunded'))).status).toBe(200);
    expect(await owned('u1')).toEqual([]);
    expect((await claim('buyer@example.test', '1042')).status).toBe(404);
  });

  it('never hands out the code of an order refunded before its approval arrived', async () => {
    await webhook(event('order.refunded'));
    await webhook(event('order.approved'));
    expect((await claim('buyer@example.test', '1042')).status).toBe(404);
    expect((await redeem(await orderCode(SECRET, 'ord-1'), 'u1')).status).toBe(400);
  });

  it('finds the codes of an account and the order of a code without reading every row', async () => {
    const plan = async (sql: string) =>
      JSON.stringify((await db.prepare(`explain query plan ${sql}`).all()).results);
    expect(await plan(`select 1 from redeem_codes where redeemed_by = 'u1'`)).toContain(
      'redeem_codes_redeemed_by',
    );
    expect(await plan(`select 1 from store_orders where code_hash = 'x'`)).toContain('store_orders_code');
  });

  it('blocks redeeming a code refunded before use', async () => {
    await webhook(event('order.approved'));
    await webhook(event('order.chargeback'));
    expect((await redeem(await orderCode(SECRET, 'ord-1'), 'u1')).status).toBe(400);
  });
});

describe('withdrawal button', () => {
  const requestNumber = async (response: Response) => (await response.text()).match(/ARR-[0-9A-F]{8}/)?.[0];

  it('gives the buyer a request number and keeps it when asked again', async () => {
    await webhook(event('order.approved'));
    expect(await pending()).toEqual({ pending: false });

    const first = await requestNumber(await withdraw());
    expect(first).toBeDefined();
    expect(await requestNumber(await withdraw())).toBe(first);
    expect(await pending()).toEqual({ pending: true });
  });

  it('keeps the code working until the money is returned', async () => {
    await webhook(event('order.approved'));
    await withdraw();
    expect((await claim('buyer@example.test', '1042')).status).toBe(200);

    await webhook(event('order.refunded'));
    expect(await pending()).toEqual({ pending: false });
    expect(await (await withdraw()).text()).toContain('ya fue reembolsada');
  });

  it('accepts the whole tenth day and nothing later', async () => {
    await webhook(event('order.approved'));
    await purchasedDaysAgo(11);
    expect((await withdraw()).status).toBe(409);
    expect(await pending()).toEqual({ pending: false });
    await purchasedDaysAgo(10.9);
    expect((await withdraw()).status).toBe(200);
  });

  it('tells nothing about orders to anyone without their email', async () => {
    await webhook(event('order.approved'));
    expect((await withdraw('other@example.test')).status).toBe(404);
    expect((await withdraw('not-an-email')).status).toBe(400);
    expect(await pending()).toEqual({ pending: false });
  });
});
