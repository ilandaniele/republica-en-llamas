import {
  CONQUEST_RULES,
  canPlayScenario,
  parseConquestMoves,
  parseConquestSetupRecord,
  replayConquest,
} from '@republica/game-engine';
import type { ConquestMove, ConquestReplay, ConquestSetupRecord } from '@republica/game-engine';
import { requireAccount, userEntitlements } from '../context.js';
import type { RouteContext } from '../context.js';
import { isRecord, isUuid, json, readJsonBody, RequestError, sha256Hex } from '../http.js';
import { enforceUserRateLimit } from '../rateLimit.js';
import { conquestTicketCutoff, issueConquestTicket } from '../tickets.js';

export const CONQUEST_RUN_MAX_BYTES = 24_576;
const LEADERBOARD_LIMIT = 100;
/** The starts with a ranking; an ordinary citizen's life scores by other rules. */
const STARTS = new Set<unknown>(['civilian', 'president']);

interface Submission {
  ticketId: string;
  setup: ConquestSetupRecord;
  moves: ConquestMove[];
}

interface StoredRun {
  id: string;
  score: number;
  moves_hash: string;
}

/** A game played under other rules would score something else here, so it is refused before replaying it. */
function assertCurrentRules(body: unknown): void {
  if (isRecord(body) && body.rules !== CONQUEST_RULES) throw new RequestError(422, 'Outdated rules');
}

function parseSubmission(body: unknown): Submission | null {
  if (!isRecord(body) || !isUuid(body.ticketId)) return null;
  const setup = parseConquestSetupRecord(body.setup);
  const moves = parseConquestMoves(body.moves);
  if (!setup || !STARTS.has(setup.startAs)) return null;
  return moves && { ticketId: body.ticketId, setup, moves };
}

export async function startConquest(ctx: RouteContext): Promise<Response> {
  const user = await requireAccount(ctx, 'Sign in to play ranked games');
  await enforceUserRateLimit(ctx.env.DB, user.id, 'conquest-start');
  const ticket = await issueConquestTicket(ctx.env.DB, user.id);
  if (!ticket) throw new RequestError(429, 'Daily run limit reached');
  return json({ ticketId: ticket.id, seed: ticket.seed });
}

async function ticketSeed(db: D1Database, userId: string, ticketId: string): Promise<number> {
  const ticket = await db
    .prepare('select seed from conquest_tickets where id = ?1 and user_id = ?2 and created_at > ?3')
    .bind(ticketId, userId, conquestTicketCutoff())
    .first<{ seed: number }>();
  if (!ticket) throw new RequestError(403, 'Invalid run ticket');
  return ticket.seed;
}

async function assertScenarioAccess(
  db: D1Database,
  userId: string,
  { scenarioId }: ConquestSetupRecord,
): Promise<void> {
  if (scenarioId && !canPlayScenario(scenarioId, await userEntitlements(db, userId)))
    throw new RequestError(403, 'Run requires purchased access');
}

function replayFinished(seed: number, { setup, moves }: Submission): ConquestReplay {
  let replay;
  try {
    replay = replayConquest(seed, setup, moves);
  } catch {
    throw new RequestError(422, 'Invalid run');
  }
  if (!replay.game.isOver) throw new RequestError(422, 'Run is not finished');
  return replay;
}

const INSERT_RUN_SQL = `insert into conquest_runs (id, user_id, ticket_id, seed, home, war_mode, scenario_id, start_as,
    score, turns, status, best_office, moves, moves_hash, created_at)
  values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)
  on conflict do nothing returning id, score, moves_hash`;

const EXISTING_RUN_SQL = `select id, score, moves_hash from conquest_runs where ticket_id = ?1 and user_id = ?2`;

export async function submitConquest(ctx: RouteContext): Promise<Response> {
  const db = ctx.env.DB;
  const user = await requireAccount(ctx, 'Sign in to save runs');
  await enforceUserRateLimit(db, user.id, 'conquest-submit');
  const body = await readJsonBody(ctx.request, CONQUEST_RUN_MAX_BYTES);
  assertCurrentRules(body);
  const submission = parseSubmission(body);
  if (!submission) throw new RequestError(400, 'Malformed run');
  const { ticketId, setup, moves } = submission;
  const seed = await ticketSeed(db, user.id, ticketId);
  await assertScenarioAccess(db, user.id, setup);

  const { game, bestOffice } = replayFinished(seed, submission);
  const movesJson = JSON.stringify(moves);
  const movesHash = await sha256Hex(JSON.stringify([setup, moves]));
  const run = await db
    .prepare(INSERT_RUN_SQL)
    .bind(
      crypto.randomUUID(),
      user.id,
      ticketId,
      seed,
      setup.home,
      setup.warMode ? 1 : 0,
      setup.scenarioId,
      setup.startAs,
      game.score,
      game.turn,
      game.player.status,
      bestOffice,
      movesJson,
      movesHash,
      new Date().toISOString(),
    )
    .first<StoredRun>();
  if (run) return json({ id: run.id, score: run.score });

  const existing = await db.prepare(EXISTING_RUN_SQL).bind(ticketId, user.id).first<StoredRun>();
  if (existing?.moves_hash !== movesHash) throw new RequestError(409, 'Run conflict');
  return json({ id: existing.id, score: existing.score, duplicate: true });
}

export const CONQUEST_LEADERBOARD_SQL = `select r.id, r.user_id, p.username, r.score, r.turns, r.status, r.best_office,
    r.scenario_id, r.war_mode, r.created_at
  from conquest_runs r join profiles p on p.id = r.user_id
  where r.start_as = ?2
  order by r.score desc, r.created_at limit ?1`;

interface LeaderboardRow {
  id: string;
  user_id: string;
  username: string;
  score: number;
  turns: number;
  status: string;
  best_office: string;
  scenario_id: string | null;
  war_mode: number;
  created_at: string;
}

export async function conquestLeaderboard(ctx: RouteContext): Promise<Response> {
  const start = ctx.url.searchParams.get('start') ?? 'civilian';
  if (!STARTS.has(start)) throw new RequestError(400, 'Unknown start');
  const { results } = await ctx.env.DB.prepare(CONQUEST_LEADERBOARD_SQL)
    .bind(LEADERBOARD_LIMIT, start)
    .all<LeaderboardRow>();
  const entries = results.map((row) => ({ ...row, war_mode: row.war_mode === 1 }));
  return json(entries, 200, { 'Cache-Control': 'no-cache' });
}
