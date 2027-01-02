import { usageDay } from './ai/usage.js';
import { guestLinkCutoff } from './guestLinks.js';
import { RATE_LIMIT_WINDOW_MS } from './rateLimit.js';
import { conquestTicketCutoff } from './tickets.js';
import { DAY_MS, HOUR_MS } from './time.js';

const NEWS_DAYS = 30;
export const CLEANUP_BATCH_SIZE = 2000;
/** Every batch is a query, and one run of the Worker has a limit of them. */
export const CLEANUP_MAX_BATCHES = 5;

interface CleanupTask {
  table: string;
  sql: string;
  cutoff: (now: number) => string | number;
}

const iso = (ms: number) => new Date(ms).toISOString();

const TASKS: CleanupTask[] = [
  {
    table: 'api_rate_limits',
    sql: `delete from api_rate_limits where rowid in (
      select rowid from api_rate_limits where window_start < ?1 limit ?2)`,
    cutoff: (now) => Math.floor(now / RATE_LIMIT_WINDOW_MS),
  },
  {
    table: 'rateLimit',
    sql: `delete from "rateLimit" where rowid in (
      select rowid from "rateLimit" where "lastRequest" < ?1 limit ?2)`,
    cutoff: (now) => now - HOUR_MS,
  },
  {
    table: 'run_tickets',
    sql: `delete from run_tickets where rowid in (
      select rowid from run_tickets where created_at < ?1 limit ?2)`,
    cutoff: (now) => iso(now - DAY_MS),
  },
  {
    table: 'conquest_tickets',
    sql: `delete from conquest_tickets where rowid in (
      select rowid from conquest_tickets where created_at < ?1 limit ?2)`,
    cutoff: conquestTicketCutoff,
  },
  {
    table: 'guest_links',
    sql: `delete from guest_links where guest_id in (
      select guest_id from guest_links where linked_at < ?1 limit ?2)`,
    cutoff: guestLinkCutoff,
  },
  {
    table: 'world_news',
    sql: `delete from world_news where rowid in (
      select rowid from world_news where day < ?1 limit ?2)`,
    cutoff: (now) => iso(now - NEWS_DAYS * DAY_MS),
  },
  {
    table: 'ai_usage',
    sql: `delete from ai_usage where (day, user_id) in (
      select day, user_id from ai_usage where day < ?1 limit ?2)`,
    cutoff: (now) => usageDay(now - DAY_MS),
  },
  {
    table: 'conquest_public_rooms',
    sql: `delete from conquest_public_rooms where rowid in (
      select rowid from conquest_public_rooms where expires_at < ?1 limit ?2)`,
    cutoff: (now) => now,
  },
  {
    table: 'verification',
    sql: `delete from "verification" where rowid in (
      select rowid from "verification" where "expiresAt" < ?1 limit ?2)`,
    cutoff: (now) => iso(now),
  },
  {
    table: 'guest_user',
    sql: `delete from "user" where rowid in (
      select rowid from "user" where "isAnonymous" = 1
      and not exists (select 1 from "session" where "userId" = "user"."id" and "expiresAt" > ?1)
      limit ?2)`,
    cutoff: (now) => iso(now),
  },
  {
    table: 'session',
    sql: `delete from "session" where rowid in (
      select rowid from "session" where "expiresAt" < ?1 limit ?2)`,
    cutoff: (now) => iso(now),
  },
];

async function runTask(db: D1Database, { sql, cutoff }: CleanupTask, now: number): Promise<number> {
  let deleted = 0;
  for (let batch = 0; batch < CLEANUP_MAX_BATCHES; batch++) {
    const { meta } = await db.prepare(sql).bind(cutoff(now), CLEANUP_BATCH_SIZE).run();
    deleted += meta.changes;
    if (meta.changes < CLEANUP_BATCH_SIZE) break;
  }
  return deleted;
}

export async function cleanupStaleRows(db: D1Database, now = Date.now()): Promise<void> {
  for (const task of TASKS) {
    try {
      console.warn({ event: 'cleanup', table: task.table, deleted: await runTask(db, task, now) });
    } catch (error) {
      console.error({ event: 'cleanup_failed', table: task.table, message: String(error) });
    }
  }
}
