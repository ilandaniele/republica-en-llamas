import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanupStaleRows } from '../cleanup.js';
import { enforceDailyLimit } from '../rateLimit.js';
import { createTestDb } from './d1.js';

const MINUTE = 60_000;
const ORDERS_A_DAY = 20;
const attempt = (who = 'buyer') =>
  enforceDailyLimit(db, who, 'store-order').then(
    () => 200,
    (error: { status: number }) => error.status,
  );

let db: D1Database;

beforeEach(() => {
  db = createTestDb();
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-01T09:00:00Z') });
});
afterEach(() => vi.useRealTimers());

async function spendTheDay(): Promise<void> {
  for (let tries = 0; tries < ORDERS_A_DAY; tries++) {
    expect(await attempt()).toBe(200);
    vi.setSystemTime(Date.now() + 2 * MINUTE);
  }
}

describe('limits that last a day', () => {
  it('count slow attempts too, each account or email on its own', async () => {
    await spendTheDay();
    expect(await attempt()).toBe(429);
    expect(await attempt('somebody else')).toBe(200);
  });

  it('outlive the cleanup and start over the next day', async () => {
    await spendTheDay();
    await cleanupStaleRows(db);
    expect(await attempt()).toBe(429);
    vi.setSystemTime(new Date('2027-01-02T00:00:30Z'));
    expect(await attempt()).toBe(200);
  });
});
