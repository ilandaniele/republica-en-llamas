import { isD1Error, RequestError, sha256Hex } from './http.js';

export const RATE_LIMIT_WINDOW_MS = 60_000;
const IP_LIMIT = 120;

/** For what an attacker would repeat slowly: guessing an order, or making the server replay long games. */
const DAILY_LIMITS = { 'store-order': 20, 'story-replay': 30 } as const;

export const USER_LIMITS = {
  'start-run': 10,
  'submit-run': 15,
  'create-checkout': 5,
  'update-profile': 5,
  redeem: 5,
  'recovery-code': 3,
  'delete-account': 5,
  'conquest-create': 5,
  'conquest-join': 20,
  'conquest-command': 60,
  'conquest-save': 40,
  'classic-save': 40,
  'conquest-start': 10,
  'conquest-submit': 10,
  ai: 6,
} as const;

export type LimitedAction = keyof typeof USER_LIMITS;

const DAY_MINUTES = 24 * 60;

/** `minutes` is how long a window lasts; it goes by its last minute, which the nightly cleanup respects. */
async function consume(db: D1Database, bucketKey: string, limit: number, minutes = 1): Promise<void> {
  const now = Date.now();
  const windowStart = (Math.floor(now / RATE_LIMIT_WINDOW_MS / minutes) + 1) * minutes - 1;
  const row = await db
    .prepare(
      `insert into api_rate_limits (bucket_key, window_start, request_count) values (?1, ?2, 1)
       on conflict(bucket_key) do update set
         request_count = case when window_start = excluded.window_start then request_count + 1 else 1 end,
         window_start = excluded.window_start
       where window_start <> excluded.window_start or request_count <= ?3
       returning request_count`,
    )
    .bind(bucketKey, windowStart, limit)
    .first<{ request_count: number }>();
  if (!row || row.request_count > limit) {
    const retryAfter = Math.ceil(((windowStart + 1) * RATE_LIMIT_WINDOW_MS - now) / 1000);
    throw new RequestError(429, 'Too many requests', retryAfter);
  }
}

export async function enforceIpRateLimit(
  db: D1Database,
  request: Request,
  action: string,
  limit = IP_LIMIT,
): Promise<void> {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  try {
    await consume(db, `ip:${action}:${await sha256Hex(ip)}`, limit);
  } catch (error) {
    if (request.method !== 'GET' || !isD1Error(error)) throw error;
    console.error({ event: 'rate_limit_unavailable', action, message: (error as Error).message });
  }
}

export function enforceUserRateLimit(db: D1Database, userId: string, action: LimitedAction): Promise<void> {
  return consume(db, `user:${action}:${userId}`, USER_LIMITS[action]);
}

/** `who` is an account or the hash of an email. */
export function enforceDailyLimit(
  db: D1Database,
  who: string,
  action: keyof typeof DAILY_LIMITS,
): Promise<void> {
  return consume(db, `day:${action}:${who}`, DAILY_LIMITS[action], DAY_MINUTES);
}
