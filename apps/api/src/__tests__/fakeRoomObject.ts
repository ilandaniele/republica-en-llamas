import { ConquestRoom } from '../conquest/ConquestRoom.js';
import type { RoomCommand } from '../conquest/types.js';
import type { RoomView } from '../conquest/view.js';
import type { Env } from '../env.js';
import { createTestDb } from './d1.js';

export class FakeSocket {
  sent: unknown[] = [];
  readyState = 1;
  closed: { code: number; reason: string } | null = null;
  private attachment: unknown = null;
  send(message: string) {
    this.sent.push(JSON.parse(message));
  }
  close(code: number, reason: string) {
    this.readyState = 3;
    this.closed = { code, reason };
  }
  serializeAttachment(value: unknown) {
    this.attachment = structuredClone(value);
  }
  deserializeAttachment() {
    return this.attachment;
  }
  lastRoom(): RoomView {
    const last = [...this.sent].reverse().find((message) => (message as { type: string }).type === 'room');
    return (last as { room: RoomView }).room;
  }
}

export function fakeRoomObject(env = { DB: createTestDb() } as Env) {
  const store = new Map<string, unknown>();
  const sockets: { ws: FakeSocket; tags: string[] }[] = [];
  let alarm: number | null = null;
  const state = {
    storage: {
      get: async (key: string) => structuredClone(store.get(key)),
      put: async (key: string, value: unknown) => void store.set(key, structuredClone(value)),
      delete: async (key: string) => store.delete(key),
      deleteAll: async () => store.clear(),
      setAlarm: async (time: number) => void (alarm = time),
      deleteAlarm: async () => void (alarm = null),
    },
    acceptWebSocket: (ws: FakeSocket, tags: string[]) => sockets.push({ ws, tags }),
    getWebSockets: (tag?: string) =>
      sockets
        .filter((entry) => entry.ws.readyState !== 3 && (!tag || entry.tags.includes(tag)))
        .map((entry) => entry.ws),
    setWebSocketAutoResponse: () => {},
  };
  const room = new ConquestRoom(state as unknown as DurableObjectState, env);
  const command = async (userId: string, command: RoomCommand) => {
    const response = await room.fetch(
      new Request('https://conquest-room/command', {
        method: 'POST',
        body: JSON.stringify({ userId, command }),
      }),
    );
    return { status: response.status, body: (await response.json()) as RoomView & { error?: string } };
  };
  const attach = (userId: string, sessionId = 'session-1') => {
    const ws = new FakeSocket();
    ws.serializeAttachment({ userId, sessionId, windowStart: Date.now(), count: 0 });
    sockets.push({ ws, tags: [userId] });
    return ws;
  };
  const message = (ws: FakeSocket, body: unknown) =>
    room.webSocketMessage(ws as unknown as WebSocket, typeof body === 'string' ? body : JSON.stringify(body));
  return { room, store, sockets, command, attach, message, alarm: () => alarm };
}
