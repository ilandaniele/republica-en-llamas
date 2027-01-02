import { FREE_TIER, dailyChallengeSeed } from '@republica/game-engine';
import { RequestError } from './http.js';
import { latestNewsSql, oldestFreshDay } from './news/worldNews.js';
import { DAY_MS } from './time.js';

const FULL_ACCESS_DAILY_RUNS = 30;
const CONQUEST_DAILY_RUNS = 20;
/** An endless game can be played over weeks and devices before it is submitted. */
export const CONQUEST_TICKET_DAYS = 90;
const MAX_CONQUEST_SEED = 2 ** 31;

const DAILY_CAP_SQL = `(case when exists(select 1 from user_entitlements where user_id = ?1 and entitlement = 'full_access')
  then ${FULL_ACCESS_DAILY_RUNS} else ${FREE_TIER.maxRunsPerDay} end)`;

export function dayAgo(): string {
  return new Date(Date.now() - DAY_MS).toISOString();
}

export function conquestTicketCutoff(now = Date.now()): string {
  return new Date(now - CONQUEST_TICKET_DAYS * DAY_MS).toISOString();
}

interface ConquestTicketRow {
  seed: number;
  /** The real news the game began with, as JSON. */
  today: string | null;
}

/** With news, the ticket keeps its own copy, so that the game is judged by what it began with. */
export function issueConquestTicket(
  db: D1Database,
  userId: string,
  withNews: boolean,
): Promise<(ConquestTicketRow & { id: string }) | null> {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]! % MAX_CONQUEST_SEED;
  return db
    .prepare(
      `insert into conquest_tickets (id, user_id, seed, created_at, today)
       select ?2, ?1, ?3, ?4, case when ?7 then (${latestNewsSql('?6')}) end
       where (select count(*) from conquest_tickets where user_id = ?1 and created_at > ?5) < ${CONQUEST_DAILY_RUNS}
       returning id, seed, today`,
    )
    .bind(
      userId,
      crypto.randomUUID(),
      seed,
      new Date().toISOString(),
      dayAgo(),
      oldestFreshDay(),
      withNews ? 1 : 0,
    )
    .first<ConquestTicketRow & { id: string }>();
}

/** What the server gave with a ticket, for whoever it was issued to and while it lasts. */
export async function conquestTicket(
  db: D1Database,
  userId: string,
  ticketId: string,
): Promise<ConquestTicketRow> {
  const ticket = await db
    .prepare('select seed, today from conquest_tickets where id = ?1 and user_id = ?2 and created_at > ?3')
    .bind(ticketId, userId, conquestTicketCutoff())
    .first<ConquestTicketRow>();
  if (!ticket) throw new RequestError(403, 'Invalid run ticket');
  return ticket;
}

export async function issueRunTicket(
  db: D1Database,
  userId: string,
  dailyDate: string | null = null,
): Promise<{ id: string; seed: number } | null> {
  const seed =
    dailyDate === null
      ? crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000
      : dailyChallengeSeed(dailyDate);
  return db
    .prepare(
      `insert into run_tickets (id, user_id, seed, created_at, daily_date)
       select ?2, ?1, ?3, ?4, ?6
       where (select count(*) from run_tickets where user_id = ?1 and created_at > ?5) < ${DAILY_CAP_SQL}
       returning id, seed`,
    )
    .bind(userId, crypto.randomUUID(), seed, new Date().toISOString(), dayAgo(), dailyDate)
    .first<{ id: string; seed: number }>();
}

export function transferGuestTickets(db: D1Database, guestId: string, userId: string): Promise<D1Result> {
  return db
    .prepare(
      `update run_tickets set user_id = ?1, created_at = ?3
       where id in (
         select id from run_tickets where user_id = ?2 and created_at > ?4
         order by created_at desc
         limit max(0, ${DAILY_CAP_SQL} - (select count(*) from run_tickets where user_id = ?1 and created_at > ?4))
       )`,
    )
    .bind(userId, guestId, new Date().toISOString(), dayAgo())
    .run();
}
