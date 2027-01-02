import {
  STORY_RULES,
  canPlayPresident,
  canPlayScenario,
  parseStorySetup,
  storyGroup,
} from '@republica/game-engine';
import type { CharacterGroup, StorySetup } from '@republica/game-engine';
import { requireAccount, userEntitlements } from '../context.js';
import type { RouteContext } from '../context.js';
import type { StoryCase, StoryVerdict } from '../conquest/StoryReferee.js';
import { isRecord, isUuid, json, readJsonBody, RequestError, sha256Hex } from '../http.js';
import { enforceDailyLimit, enforceUserRateLimit } from '../rateLimit.js';
import { latestNews, readNews } from '../news/worldNews.js';
import { conquestTicket } from '../tickets.js';

/** The longest log and what goes around it. */
export const CONQUEST_STORY_MAX_BYTES = 32_768;
const LEADERBOARD_LIMIT = 100;
const GROUPS: readonly CharacterGroup[] = ['president', 'figure', 'civilian'];

interface Submission {
  ticketId: string;
  setup: StorySetup;
  moves: unknown[];
}

interface StoredStory {
  id: string;
  score: number;
  moves_hash: string;
}

function parseSubmission(body: unknown): Submission {
  if (!isRecord(body) || !isUuid(body.ticketId)) throw new RequestError(400, 'Malformed run');
  if (body.rules !== STORY_RULES) throw new RequestError(422, 'Outdated rules');
  const setup = parseStorySetup(body.setup);
  if (!setup || !Array.isArray(body.moves)) throw new RequestError(400, 'Malformed run');
  return { ticketId: body.ticketId, setup, moves: body.moves };
}

async function assertCastAccess(db: D1Database, userId: string, setup: StorySetup): Promise<void> {
  const { character, scenarioId } = setup;
  const owned = await userEntitlements(db, userId);
  const isPresidentLocked =
    storyGroup(setup) === 'president' && character && !canPlayPresident(character, owned);
  if (isPresidentLocked || (scenarioId && !canPlayScenario(scenarioId, owned)))
    throw new RequestError(403, 'Run requires purchased access');
}

/** Each account has its own referee, so a long game never holds up anybody else's. */
async function askReferee({ env }: RouteContext, userId: string, story: StoryCase): Promise<StoryVerdict> {
  const referees = env.STORY_REFEREES;
  if (!referees) throw new RequestError(503, 'Service unavailable');
  const response = await referees
    .get(referees.idFromName(userId))
    .fetch('https://story-referee/', { method: 'POST', body: JSON.stringify(story) })
    .catch(() => null);
  if (!response) throw new RequestError(503, 'Service unavailable');
  if (!response.ok) throw new RequestError(422, 'Invalid run');
  return response.json<StoryVerdict>();
}

const INSERT_STORY_SQL = `insert into conquest_stories (id, user_id, ticket_id, seed, cast_group, character,
    scenario_id, home, war_mode, score, turns, status, best_office, moves, moves_hash, created_at)
  values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)
  on conflict do nothing returning id, score, moves_hash`;

const EXISTING_STORY_SQL = `select id, score, moves_hash from conquest_stories where ticket_id = ?1 and user_id = ?2`;

/**
 * Ranks an endless game with the score the server gets by playing it again. Points are never lost, so a game
 * cut short by whoever sends it only ranks lower, and there is no need to ask that it be over.
 */
export async function submitConquestStory(ctx: RouteContext): Promise<Response> {
  const db = ctx.env.DB;
  const user = await requireAccount(ctx, 'Sign in to save runs');
  await enforceUserRateLimit(db, user.id, 'conquest-submit');
  const { ticketId, setup, moves } = parseSubmission(
    await readJsonBody(ctx.request, CONQUEST_STORY_MAX_BYTES),
  );
  const { seed, today } = await conquestTicket(db, user.id, ticketId);
  await assertCastAccess(db, user.id, setup);
  const movesHash = await sha256Hex(JSON.stringify([setup, moves]));

  const existing = await db.prepare(EXISTING_STORY_SQL).bind(ticketId, user.id).first<StoredStory>();
  if (existing) return repeated(existing, movesHash);

  await enforceDailyLimit(db, user.id, 'story-replay');
  const { score, turns, status, bestOffice } = await askReferee(ctx, user.id, {
    seed,
    setup,
    moves,
    today: readNews(today),
  });
  const story = await db
    .prepare(INSERT_STORY_SQL)
    .bind(
      crypto.randomUUID(),
      user.id,
      ticketId,
      seed,
      storyGroup(setup),
      setup.character,
      setup.scenarioId,
      setup.home,
      setup.warMode ? 1 : 0,
      score,
      turns,
      status,
      bestOffice,
      JSON.stringify(moves),
      movesHash,
      new Date().toISOString(),
    )
    .first<StoredStory>();
  if (!story) throw new RequestError(409, 'Run conflict');
  return json({ id: story.id, score: story.score });
}

function repeated({ id, score, moves_hash }: StoredStory, movesHash: string): Response {
  if (moves_hash !== movesHash) throw new RequestError(409, 'Run conflict');
  return json({ id, score, duplicate: true });
}

export const CONQUEST_STORIES_SQL = `select s.id, s.user_id, p.username, s.score, s.turns, s.status, s.best_office,
    s.character, s.scenario_id, s.war_mode, s.created_at
  from conquest_stories s join profiles p on p.id = s.user_id
  where s.cast_group = ?2
  order by s.score desc, s.created_at limit ?1`;

interface StoryRow {
  id: string;
  user_id: string;
  username: string;
  score: number;
  turns: number;
  status: string;
  best_office: string;
  character: string | null;
  scenario_id: string | null;
  war_mode: number;
  created_at: string;
}

export async function conquestStories(ctx: RouteContext): Promise<Response> {
  const group = GROUPS.find((option) => option === (ctx.url.searchParams.get('group') ?? 'civilian'));
  if (!group) throw new RequestError(400, 'Unknown group');
  const { results } = await ctx.env.DB.prepare(CONQUEST_STORIES_SQL)
    .bind(LEADERBOARD_LIMIT, group)
    .all<StoryRow>();
  const entries = results.map((row) => ({ ...row, war_mode: row.war_mode === 1 }));
  return json(entries, 200, { 'Cache-Control': 'no-cache' });
}

/** What the real news talks about, for the games of those who play without an account. */
export async function conquestNews({ env }: RouteContext): Promise<Response> {
  return json(await latestNews(env.DB), 200, { 'Cache-Control': 'public, max-age=3600' });
}
