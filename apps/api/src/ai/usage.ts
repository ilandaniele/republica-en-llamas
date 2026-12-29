import { RequestError } from '../http.js';

export const DAILY_CALLS_PER_USER = 30;
/** Keeps the whole account inside the 10,000 free neurons Workers AI gives a day. */
export const DAILY_CALLS_TOTAL = 300;
/** A failed call is given back to the player, up to here; it always counts for the account. */
export const DAILY_REFUNDS = 10;

export const usageDay = (now = Date.now()): string => new Date(now).toISOString().slice(0, 10);

/** Counts one call before it is made, in a single statement so that two at once cannot pass the limit. */
export async function takeCall(db: D1Database, userId: string, day = usageDay()): Promise<void> {
  const row = await db
    .prepare(
      `insert into ai_usage (day, user_id, calls)
       select ?1, ?2, 1 where (select coalesce(sum(calls), 0) from ai_usage where day = ?1) < ?4
       on conflict(day, user_id) do update set calls = calls + 1 where calls - refunded < ?3
       returning calls`,
    )
    .bind(day, userId, DAILY_CALLS_PER_USER, DAILY_CALLS_TOTAL)
    .first();
  if (!row) throw new RequestError(429, 'ai_out_of_calls');
}

export async function refundCall(db: D1Database, userId: string, day = usageDay()): Promise<void> {
  await db
    .prepare(
      `update ai_usage set refunded = refunded + 1
       where day = ?1 and user_id = ?2 and refunded < min(calls, ?3)`,
    )
    .bind(day, userId, DAILY_REFUNDS)
    .run();
}

export async function callsLeft(db: D1Database, userId: string, day = usageDay()): Promise<number> {
  const row = await db
    .prepare(
      `select coalesce(sum(calls), 0) as total,
         coalesce(sum(case when user_id = ?2 then calls - refunded end), 0) as mine
       from ai_usage where day = ?1`,
    )
    .bind(day, userId)
    .first<{ total: number; mine: number }>();
  const { total = 0, mine = 0 } = row ?? {};
  return Math.max(0, Math.min(DAILY_CALLS_PER_USER - mine, DAILY_CALLS_TOTAL - total));
}
