import type { ConquestRankingStatus } from '@republica/game-engine';
import { sha256Hex } from '../http.js';
import { humans } from './seating.js';
import type { RankedPlayer, RoomRanking, RoomRecord } from './types.js';

const MIN_ACCOUNTS = 2;
/** Finished matches the same accounts can count per UTC day. */
export const DAILY_MATCHES = 3;
const BOARD_ROWS = 50;

/** How each person ended. Whoever left or was being covered for did not reach the end, so did not win. */
export function finalRanking(room: RoomRecord, now: number): RoomRanking {
  const { seats, winners } = room.match!;
  const players = humans(room).map(({ userId, seat: id }): RankedPlayer => {
    const seat = seats.find((entry) => entry.id === id)!;
    const present = !seat.left && !seat.ai && !seat.bot;
    return { userId, present, won: present && winners.includes(id), score: present ? seat.score : 0 };
  });
  return { status: 'pending', players, playedOn: new Date(now).toISOString().slice(0, 10) };
}

const ACCOUNTS_SQL = `select id from "user"
  where id in (select value from json_each(?1)) and coalesce("isAnonymous", 0) = 0`;

const RESULTS_SQL = `insert into conquest_online_results (room, user_id, lineup, won, score, played_on)
  select ?1, u.id, ?2, value ->> 'won', value ->> 'score', ?3
  from json_each(?4) join "user" u on u.id = value ->> 'userId'
  where (select count(distinct room) from conquest_online_results
         where lineup = ?2 and played_on = ?3 and room <> ?1) < ?5
  on conflict (room, user_id) do nothing`;

/** Writes a finished match once, if it counts, and says whether it did; safe to repeat. */
export async function recordRanking(
  db: D1Database,
  code: string,
  { players, playedOn }: RoomRanking,
): Promise<Pick<RoomRanking, 'status' | 'accounts'>> {
  const ids = JSON.stringify(players.map(({ userId }) => userId));
  const { results } = await db.prepare(ACCOUNTS_SQL).bind(ids).all<{ id: string }>();
  const accounts = results.map(({ id }) => id);
  const ranked = players.filter(({ userId }) => accounts.includes(userId));
  const finishers = ranked.filter(({ present }) => present).map(({ userId }) => userId);
  if (finishers.length < MIN_ACCOUNTS) return { status: 'few_accounts', accounts };
  const lineup = await sha256Hex(finishers.sort().join(' '));
  const [, written] = await db.batch<{ room: string }>([
    db.prepare(RESULTS_SQL).bind(code, lineup, playedOn, JSON.stringify(ranked), DAILY_MATCHES),
    db.prepare('select room from conquest_online_results where room = ?1 limit 1').bind(code),
  ]);
  return { status: written!.results.length ? 'counted' : 'daily_limit', accounts };
}

/** What a finished match meant for one player's ranking; null in rooms from before it existed. */
export function rankingStatus({ ranking }: RoomRecord, userId: string): ConquestRankingStatus | null {
  if (!ranking) return null;
  const { status, accounts = [], players } = ranking;
  if (status === 'pending') return 'pending';
  if (!accounts.includes(userId)) return 'guest';
  if (status !== 'counted') return status;
  return players.some((player) => player.userId === userId && player.present) ? 'counted' : 'absent';
}

export const ONLINE_LEADERBOARD_SQL = `select p.username, sum(r.won) as wins, count(*) as matches,
    max(r.score) as best_score
  from conquest_online_results r join profiles p on p.id = r.user_id
  group by r.user_id
  order by wins desc, best_score desc limit ?1`;

export interface OnlineLeaderboardRow {
  username: string;
  wins: number;
  matches: number;
  best_score: number;
}

export async function onlineLeaderboard(db: D1Database): Promise<OnlineLeaderboardRow[]> {
  const { results } = await db.prepare(ONLINE_LEADERBOARD_SQL).bind(BOARD_ROWS).all<OnlineLeaderboardRow>();
  return results;
}
