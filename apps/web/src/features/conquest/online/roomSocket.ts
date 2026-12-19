import type { ConquestRoomMessage } from '@republica/game-engine';
import { roomSocketUrl } from './onlineApi.js';

export type SocketStatus = 'connecting' | 'open' | 'reconnecting';

export interface RoomSocketHandlers {
  onMessage: (message: ConquestRoomMessage) => void;
  onStatus: (status: SocketStatus) => void;
  /** The server closed the socket on purpose (room closed, not a member, abuse): do not retry. */
  onClosed: (reason: string) => void;
  /** Several reconnects failed in a row; the caller checks over HTTP whether the room still exists. */
  onUnreachable: () => void;
}

export interface RoomSocket {
  send: (message: object) => boolean;
  close: () => void;
}

const PING_MS = 25_000;
const MAX_BACKOFF_MS = 15_000;
const CHECK_EVERY_ATTEMPTS = 3;
const NORMAL_CLOSE = 1000;
const POLICY_CLOSE = 1008;

/** Hibernation-friendly room socket: `ping` is answered by the runtime, reconnects back off up to 15 s. */
export function openRoomSocket(code: string, handlers: RoomSocketHandlers): RoomSocket {
  let socket: WebSocket | null = null;
  let attempts = 0;
  let stopped = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let ping: ReturnType<typeof setInterval> | undefined;

  const scheduleReconnect = () => {
    attempts += 1;
    if (attempts % CHECK_EVERY_ATTEMPTS === 0) handlers.onUnreachable();
    handlers.onStatus('reconnecting');
    retry = setTimeout(connect, Math.min(MAX_BACKOFF_MS, 1000 * 2 ** (attempts - 1)));
  };

  function connect() {
    if (stopped) return;
    clearTimeout(retry);
    handlers.onStatus(attempts ? 'reconnecting' : 'connecting');
    const ws = new WebSocket(roomSocketUrl(code));
    socket = ws;
    ws.onopen = () => {
      attempts = 0;
      handlers.onStatus('open');
      ping = setInterval(() => ws.send('ping'), PING_MS);
    };
    ws.onmessage = (event: MessageEvent<string>) => {
      if (event.data === 'pong') return;
      try {
        handlers.onMessage(JSON.parse(event.data) as ConquestRoomMessage);
      } catch {
        // Ignore frames that are not JSON.
      }
    };
    ws.onclose = (event) => {
      clearInterval(ping);
      if (socket !== ws || stopped) return;
      socket = null;
      if (event.code === NORMAL_CLOSE || event.code === POLICY_CLOSE) {
        stopped = true;
        handlers.onClosed(event.reason);
        return;
      }
      scheduleReconnect();
    };
  }

  const wake = () => {
    if (stopped || socket || document.visibilityState === 'hidden') return;
    connect();
  };
  window.addEventListener('online', wake);
  document.addEventListener('visibilitychange', wake);
  connect();

  return {
    send(message) {
      if (socket?.readyState !== WebSocket.OPEN) return false;
      socket.send(JSON.stringify(message));
      return true;
    },
    close() {
      stopped = true;
      clearTimeout(retry);
      clearInterval(ping);
      window.removeEventListener('online', wake);
      document.removeEventListener('visibilitychange', wake);
      socket?.close(NORMAL_CLOSE);
      socket = null;
    },
  };
}
