import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import type { ConquestRoomView } from '@republica/game-engine';
import { ApiClient, PASSWORD, signInAsGuest, signUp } from './client.js';

const ROOMS = '/api/conquest/rooms';
const BOARD = '/api/conquest/online-leaderboard';

interface Row {
  username: string;
  wins: number;
  matches: number;
  best_score: number;
}

const usernameOf = async (client: ApiClient) =>
  (await client.json<{ username: string }>('/api/profile')).body.username;
const board = async () => (await new ApiClient().json<Row[]>(BOARD)).body;

async function playMatch(host: ApiClient, rival: ApiClient): Promise<ConquestRoomView> {
  const { body } = await host.json<ConquestRoomView>(ROOMS, {
    body: { name: 'Ana', maxPlayers: 2, turnLimit: 8 },
  });
  const path = `${ROOMS}/${body.code}`;
  await rival.request(`${path}/join`, { body: { name: 'Beto' } });
  await rival.request(`${path}/lobby`, { body: { ready: true } });
  let room = (await host.json<ConquestRoomView>(`${path}/start`, { body: {} })).body;
  while (room.status === 'playing') {
    await rival.request(`${path}/end-turn`, { body: {} });
    room = (await host.json<ConquestRoomView>(`${path}/end-turn`, { body: {} })).body;
  }
  return room;
}

describe('online conquest ranking', () => {
  it('ranks a match between two accounts and forgets an account when it is deleted', async () => {
    const host = await signUp();
    const rival = await signUp();
    const names = await Promise.all([usernameOf(host), usernameOf(rival)]);
    const room = await playMatch(host, rival);
    expect(room).toMatchObject({ status: 'finished', ranking: 'counted' });

    const rows = (await board()).filter(({ username }) => names.includes(username));
    expect(rows).toHaveLength(2);
    expect(rows.map(({ matches }) => matches)).toEqual([1, 1]);
    expect(rows.reduce((wins, row) => wins + row.wins, 0)).toBe(room.match!.winners.length);
    for (const row of rows)
      expect(Object.keys(row).sort()).toEqual(['best_score', 'matches', 'username', 'wins']);

    const deleted = await rival.request('/api/account', { method: 'DELETE', body: { proof: PASSWORD } });
    expect(deleted.status).toBe(200);
    expect((await board()).map(({ username }) => username)).not.toContain(names[1]);
    const left = await env.DB.prepare('select count(*) as total from conquest_online_results where room = ?1')
      .bind(room.code)
      .first<{ total: number }>();
    expect(left!.total).toBe(1);
  });

  it('does not rank a match against a guest', async () => {
    const host = await signUp();
    const room = await playMatch(host, await signInAsGuest());
    expect(room).toMatchObject({ status: 'finished', ranking: 'few_accounts' });
    const name = await usernameOf(host);
    expect((await board()).map(({ username }) => username)).not.toContain(name);
  });
});
