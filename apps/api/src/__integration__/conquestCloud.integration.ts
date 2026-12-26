import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import type { TodaysWorld } from '@republica/game-engine';
import { playConquest } from '../__tests__/conquestPlay.js';
import { STORY_OPTIONS, playStory } from '../__tests__/storyPlay.js';
import { ApiClient, signInAsGuest, signUp } from './client.js';

interface CloudReply {
  cloud: { save: unknown; revision: string } | null;
}

describe('conquest cloud on real D1', () => {
  it('continues a game on another device and refuses stale writes', async () => {
    const client = await signUp();
    const save = playConquest(5, { turns: 2 });
    const put = (body: unknown) =>
      client.json<{ revision: string }>('/api/conquest/save', { method: 'PUT', body });
    const { status, body } = await put({ save, baseRevision: null });
    expect(status).toBe(200);
    expect((await put({ save, baseRevision: null })).status).toBe(409);

    const stored = await client.json<CloudReply>('/api/conquest/save');
    expect(stored.body.cloud).toMatchObject({ save, revision: body.revision });

    const path = `/api/conquest/save?revision=${body.revision}`;
    expect((await client.request(path, { method: 'DELETE' })).status).toBe(200);
    expect((await put({ save, baseRevision: body.revision })).status).toBe(409);
  });

  it('ranks a replayed game and forgets everything with the account', async () => {
    const client = await signUp();
    const ticket = await client.json<{ ticketId: string; seed: number }>('/api/conquest/start', { body: {} });
    const { ticketId, seed } = ticket.body;
    const { game, record } = playConquest(seed, { ticketId });
    const submit = () => client.json<{ id: string; score: number }>('/api/conquest/submit', { body: record });
    const first = await submit();
    expect(first).toMatchObject({ status: 200, body: { score: game.score } });
    expect((await submit()).body).toEqual({ ...first.body, duplicate: true });

    const board = await new ApiClient().json<{ id: string; user_id: string }[]>('/api/conquest/leaderboard');
    const entry = board.body.find((row) => row.id === first.body.id)!;
    expect(entry).toMatchObject({ score: game.score });

    await env.DB.prepare('delete from "user" where id = ?1').bind(entry.user_id).run();
    const left = await env.DB.prepare(
      `select (select count(*) from conquest_runs where user_id = ?1)
         + (select count(*) from conquest_tickets where user_id = ?1) as n`,
    )
      .bind(entry.user_id)
      .first<{ n: number }>();
    expect(left?.n).toBe(0);
  });

  it('replays an endless game in its own Durable Object and ranks it', async () => {
    const client = await signUp();
    const day = new Date().toISOString().slice(0, 10);
    const today: TodaysWorld = { day, topics: [{ kind: 'epidemic', nation: 'cd' }] };
    await env.DB.prepare('insert into world_news (day, news, created_at) values (?1, ?2, ?1)')
      .bind(day, JSON.stringify(today))
      .run();
    const ticket = await client.json<{ ticketId: string; seed: number; today: TodaysWorld }>(
      '/api/conquest/start',
      { body: { news: true } },
    );
    const { ticketId, seed } = ticket.body;
    expect(ticket.body.today).toEqual(today);
    const { game, record } = playStory(seed, ticketId, { options: { ...STORY_OPTIONS, today }, turns: 40 });
    const submit = (moves: unknown) =>
      client.json<{ id: string; score: number }>('/api/conquest/stories', { body: { ...record, moves } });
    expect((await submit([[1, 0], ...record.moves])).status).toBe(422);
    const first = await submit(record.moves);
    expect(first).toMatchObject({ status: 200, body: { score: game.score } });

    const board = await new ApiClient().json<{ id: string }[]>('/api/conquest/stories?group=figure');
    expect(board.body).toContainEqual(expect.objectContaining({ id: first.body.id, turns: game.turn }));

    const save = { game, record };
    const put = { method: 'PUT', body: { save, baseRevision: null } };
    expect((await client.request('/api/conquest/save', put)).status).toBe(200);
    expect((await client.json<CloudReply>('/api/conquest/save')).body.cloud).toMatchObject({ save });
  });

  it('keeps guests out and other origins away', async () => {
    const guest = await signInAsGuest();
    expect((await guest.request('/api/conquest/save')).status).toBe(403);
    expect((await guest.request('/api/conquest/start', { body: {} })).status).toBe(403);
    const client = await signUp();
    const foreign = { body: {}, headers: { origin: 'https://evil.test' } };
    expect((await client.request('/api/conquest/submit', foreign)).status).toBe(403);
  });
});
