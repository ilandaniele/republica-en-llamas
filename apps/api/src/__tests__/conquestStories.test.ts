import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConquestOptions } from '@republica/game-engine';
import type { Auth } from '../auth.js';
import type { RouteContext } from '../context.js';
import { StoryReferee } from '../conquest/StoryReferee.js';
import type { Env } from '../env.js';
import { errorResponse } from '../http.js';
import { enforceDailyLimit } from '../rateLimit.js';
import { startConquest } from '../routes/conquestRuns.js';
import {
  CONQUEST_STORIES_SQL,
  CONQUEST_STORY_MAX_BYTES,
  conquestNews,
  conquestStories,
  submitConquestStory,
} from '../routes/conquestStories.js';
import { createTestDb } from './d1.js';
import { STORY_OPTIONS, playStory } from './storyPlay.js';

const WEB_URL = 'https://game.test';
type Handler = (ctx: RouteContext) => Promise<Response>;

let db: D1Database;
let askedFor: string[];
const judge = vi.fn((request: Request) => new StoryReferee().fetch(request));
const STORY_REFEREES = {
  idFromName: (name: string) => name,
  get: (name: string) => ({
    fetch: (url: string, init: RequestInit) => {
      askedFor.push(name);
      return judge(new Request(url, init));
    },
  }),
};

async function call(
  handler: Handler,
  path: string,
  id: string | null,
  body?: unknown,
  env: Partial<Env> = {},
) {
  const request = new Request(`${WEB_URL}/api/conquest/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'content-type': 'application/json', origin: WEB_URL },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const auth = {
    api: {
      getSession: async () =>
        id && { user: { id, isAnonymous: id === 'guest' }, session: { id: 'session-1' } },
    },
  } as unknown as Auth;
  const bindings = { DB: db, WEB_URL, STORY_REFEREES, ...env } as unknown as Env;
  const response = await handler({ env: bindings, request, url: new URL(request.url), auth }).catch(
    errorResponse,
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { status: response.status, body: (await response.json()) as any };
}

const submit = (body: unknown, id: string | null = 'alice', env?: Partial<Env>) =>
  call(submitConquestStory, 'stories', id, body, env);
const board = (query = '') => call(conquestStories, `stories${query}`, null);

async function played(options: Partial<ConquestOptions> = {}, id = 'alice') {
  const { body } = await call(startConquest, 'start', id, {});
  return playStory(body.seed, body.ticketId, { options: { ...STORY_OPTIONS, ...options } });
}

async function addUser(id: string): Promise<void> {
  await db
    .prepare(
      `insert into "user" (id, name, email, emailVerified, createdAt, updatedAt, isAnonymous)
       values (?1, 'Test', ?1 || '@example.test', 0, ?2, ?2, 0)`,
    )
    .bind(id, new Date().toISOString())
    .run();
  await db.prepare('insert into profiles (id, username) values (?1, ?2)').bind(id, `jugador_${id}`).run();
}

const grant = (entitlement: string) =>
  db
    .prepare('insert into user_entitlements (user_id, entitlement) values (?1, ?2)')
    .bind('alice', entitlement)
    .run();

beforeEach(async () => {
  db = createTestDb();
  askedFor = [];
  judge.mockClear();
  await addUser('alice');
  await addUser('bob');
});

const NEWS = { day: '', topics: [{ kind: 'border_clash', nation: 'ru', rival: 'ua' }] } as const;

/** Leaves the news of some days ago as the latest. */
async function publishNews(daysAgo: number, news: object = NEWS): Promise<string> {
  const day = new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
  await db
    .prepare('insert into world_news (day, news, created_at) values (?1, ?2, ?1)')
    .bind(day, JSON.stringify({ ...news, day }))
    .run();
  return day;
}

const begin = async (body: unknown) => (await call(startConquest, 'start', 'alice', body)).body;

describe('games that begin with the real news', () => {
  it('are judged by the news of their ticket, whatever the player says and whatever comes next', async () => {
    const day = await publishNews(1);
    const { ticketId, seed, today } = await begin({ news: true });
    expect(today).toEqual({ ...NEWS, day });
    await db.prepare('delete from world_news').run();
    await publishNews(0, { topics: [{ kind: 'epidemic', nation: 'cd' }] });

    const { game, record } = playStory(seed, ticketId, { options: { ...STORY_OPTIONS, today }, turns: 30 });
    const plain = playStory(seed, ticketId, { turns: 30 });
    expect(game.world!.today).toEqual({ day, topics: [] });
    expect(plain.game.world).not.toHaveProperty('today');
    const lie = { ...record, setup: { ...record.setup, today: null } };
    expect(await submit(lie)).toMatchObject({ status: 200, body: { score: game.score } });
  });

  it('have none when they do not ask, or when there is nothing recent', async () => {
    await publishNews(9);
    expect((await begin({ news: true })).today).toBeNull();
    await publishNews(1);
    expect((await begin({})).today).toBeNull();
    expect((await begin({ news: 'yes' })).today).toBeNull();
  });

  it('are the same for whoever plays without an account', async () => {
    expect((await call(conquestNews, 'news', null)).body).toBeNull();
    const day = await publishNews(1);
    await publishNews(2);
    expect((await call(conquestNews, 'news', null)).body).toEqual({ ...NEWS, day });
  });
});

describe('ranking of endless games', () => {
  it('publishes the score the server gets by playing it again, in the table of its cast', async () => {
    const { game, record } = await played();
    expect(game.score).toBeGreaterThan(0);
    const first = await submit({ ...record, score: 99_999 });
    expect(first).toMatchObject({ status: 200, body: { score: game.score } });
    expect(askedFor).toEqual(['alice']);
    expect((await board('?group=figure')).body).toEqual([
      expect.objectContaining({
        id: first.body.id,
        username: 'jugador_alice',
        score: game.score,
        turns: game.turn,
        character: 'mayor',
        scenario_id: null,
        war_mode: false,
        best_office: 'intendente',
      }),
    ]);
    expect((await board()).body).toEqual([]);
  });

  it('answers a repeated game without playing it again and refuses another one with its ticket', async () => {
    const { record } = await played();
    const first = await submit(record);
    expect((await submit(record)).body).toEqual({ ...first.body, duplicate: true });
    expect(judge).toHaveBeenCalledTimes(1);
    expect((await submit({ ...record, moves: record.moves.slice(0, -1) })).status).toBe(409);
  });

  it('replays so many games a day for each account, broken ones included', async () => {
    const { record } = await played();
    for (let replay = 0; replay < 30; replay++) await enforceDailyLimit(db, 'alice', 'story-replay');
    expect((await submit(record)).status).toBe(429);
    expect(judge).not.toHaveBeenCalled();
  });

  it('refuses what it cannot replay', async () => {
    const { record } = await played();
    const { moves, setup } = record;
    for (const wrong of [[...moves, [0]], [[1, 0], ...moves], [['x']], moves.slice(1)])
      expect(await submit({ ...record, moves: wrong })).toMatchObject({ status: 422 });
    expect((await submit({ ...record, rules: 99 })).body.error).toBe('Outdated rules');
    expect((await submit({ ...record, moves: 'all' })).status).toBe(400);
    expect((await submit({ ...record, setup: { ...setup, character: 'nobody' } })).status).toBe(400);
    expect((await submit({ ...record, ticketId: 'mine' })).status).toBe(400);
    expect((await submit({ ...record, moves: 'x'.repeat(CONQUEST_STORY_MAX_BYTES) })).status).toBe(413);
    expect((await board('?group=figure')).body).toEqual([]);
  });

  it('only takes a ticket from whoever got it', async () => {
    const { record } = await played();
    expect((await submit(record, 'bob')).status).toBe(403);
    expect((await submit(record, 'guest')).status).toBe(403);
    expect((await submit(record, null)).status).toBe(401);
    expect(judge).not.toHaveBeenCalled();
  });

  it.each([
    [{ character: 'bregman' }, 'presidents_pack'],
    [{ character: 'mayor', scenarioId: 'convertibilidad' }, 'mode_historical'],
  ] as const)('asks for the purchase behind %j', async (options, entitlement) => {
    const { record } = await played(options);
    const refused = await submit(record);
    expect(refused).toMatchObject({ status: 403, body: { error: 'Run requires purchased access' } });
    await grant(entitlement);
    expect((await submit(record)).status).toBe(200);
  });

  it('says so when nobody can judge the game', async () => {
    const { record } = await played();
    expect((await submit(record, 'alice', { STORY_REFEREES: undefined as never })).status).toBe(503);
    judge.mockRejectedValueOnce(new Error('exceeded CPU'));
    expect((await submit(record)).status).toBe(503);
    expect((await submit(record)).status).toBe(200);
  });

  it('reads each table from its index and knows no others', async () => {
    const { results } = await db
      .prepare(`explain query plan ${CONQUEST_STORIES_SQL}`)
      .bind(100, 'figure')
      .all<{ detail: string }>();
    expect(results.map(({ detail }) => detail).join()).toContain('conquest_stories_board_idx');
    expect(results.map(({ detail }) => detail).join()).not.toContain('TEMP B-TREE');
    expect((await board('?group=all')).status).toBe(400);
  });
});
