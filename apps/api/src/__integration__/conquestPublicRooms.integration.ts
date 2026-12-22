import { describe, expect, it } from 'vitest';
import type { ConquestPublicRoom, ConquestRoomView } from '@republica/game-engine';
import { ApiClient, WEB_URL, signInAsGuest } from './client.js';

const ROOMS = '/api/conquest/rooms';

async function listed(code: string): Promise<ConquestPublicRoom | undefined> {
  const { status, body } = await new ApiClient().json<ConquestPublicRoom[]>(ROOMS);
  expect(status).toBe(200);
  return body.find((room) => room.code === code);
}

async function connect(client: ApiClient, code: string): Promise<WebSocket> {
  const response = await client.request(`${ROOMS}/${code}/ws`, {
    headers: { Upgrade: 'websocket', origin: WEB_URL },
  });
  expect(response.status).toBe(101);
  const socket = response.webSocket!;
  socket.accept();
  return socket;
}

describe('public conquest rooms', () => {
  it('lists a public room to strangers while its host waits, and drops it when the match starts', async () => {
    const host = await signInAsGuest();
    const created = await host.json<ConquestRoomView>(ROOMS, { body: { name: 'Ana', maxPlayers: 3 } });
    const { code } = created.body;
    const socket = await connect(host, code);
    expect(await listed(code)).toBeUndefined();

    await host.request(`${ROOMS}/${code}/lobby`, { body: { isPublic: true } });
    const entry = await listed(code);
    expect(entry).toMatchObject({ host: 'Ana', players: 1, maxPlayers: 3, scenarioId: null });
    expect(Object.keys(entry!).sort()).toEqual([
      'code',
      'host',
      'maxPlayers',
      'openedAgo',
      'players',
      'scenarioId',
      'warMode',
    ]);

    const guest = await signInAsGuest();
    await guest.request(`${ROOMS}/${code}/join`, { body: { name: 'Beto' } });
    expect((await listed(code))?.players).toBe(2);
    await guest.request(`${ROOMS}/${code}/lobby`, { body: { ready: true } });
    const started = await host.request(`${ROOMS}/${code}/start`, { body: {} });
    expect(started.status).toBe(200);
    expect(await listed(code)).toBeUndefined();
    socket.close(1000, 'done');
  });

  it('keeps out whoever the host removed and offers the seat again', async () => {
    const host = await signInAsGuest();
    const { body } = await host.json<ConquestRoomView>(ROOMS, { body: { name: 'Ana', maxPlayers: 2 } });
    const path = `${ROOMS}/${body.code}`;
    await connect(host, body.code);
    await host.request(`${path}/lobby`, { body: { isPublic: true } });
    const guest = await signInAsGuest();
    await guest.request(`${path}/join`, { body: { name: 'Beto' } });
    expect(await listed(body.code)).toBeUndefined();
    expect((await guest.request(`${path}/remove`, { body: { seat: 's1' } })).status).toBe(403);

    expect((await host.request(`${path}/remove`, { body: { seat: 's2' } })).status).toBe(200);
    expect((await listed(body.code))?.players).toBe(1);
    const back = await guest.json(`${path}/join`, { body: { name: 'Otro' } });
    expect(back).toMatchObject({ status: 403, body: { error: 'removed' } });
  });

  it('answers whoever leaves while others stay', async () => {
    const host = await signInAsGuest();
    const { body } = await host.json<ConquestRoomView>(ROOMS, { body: { name: 'Ana' } });
    const guest = await signInAsGuest();
    await guest.request(`${ROOMS}/${body.code}/join`, { body: { name: 'Beto' } });
    const left = await guest.json<{ closed: boolean }>(`${ROOMS}/${body.code}/leave`, { body: {} });
    expect(left).toMatchObject({ status: 200, body: { closed: true } });
  });

  it('drops the room when its last player leaves', async () => {
    const host = await signInAsGuest();
    const { body } = await host.json<ConquestRoomView>(ROOMS, { body: { name: 'Ana' } });
    await connect(host, body.code);
    await host.request(`${ROOMS}/${body.code}/lobby`, { body: { isPublic: true } });
    expect(await listed(body.code)).toBeDefined();
    await host.request(`${ROOMS}/${body.code}/leave`, { body: {} });
    expect(await listed(body.code)).toBeUndefined();
  });

  it('limits how often one address can read the list', async () => {
    const client = new ApiClient();
    let status = 200;
    for (let i = 0; i < 245 && status === 200; i++) status = (await client.request(ROOMS)).status;
    expect(status).toBe(429);
  });
});
