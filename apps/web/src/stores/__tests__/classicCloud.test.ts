import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ClassicSave } from '@republica/game-engine';
import { createFakeSaveServer } from '../../lib/cloudSave/__tests__/fakeSaveServer.js';

const api = vi.hoisted(() => ({ apiGet: vi.fn(), apiSend: vi.fn(), apiDelete: vi.fn() }));
vi.mock('../../lib/api.js', async (original) => ({ ...(await original<object>()), ...api }));
vi.mock('../../lib/analytics.js', () => ({
  trackTurnCompleted: vi.fn(),
  trackCrisisTriggered: vi.fn(),
  trackPressAction: vi.fn(),
}));
vi.mock('../../lib/runTicket.js', async (original) => ({
  ...(await original<object>()),
  requestRunTicket: vi.fn(async () => {
    seed += 1;
    return { ticket: { id: `ticket-${seed}`, seed }, error: null };
  }),
}));

const {
  CLASSIC_MARK_NAME,
  classicCloudSettled,
  connectClassicCloud,
  leaveClassicCloud,
  resolveClassicConflict,
  useClassicCloudStore,
} = await import('../classicCloud.js');
const { useGameStore } = await import('../gameStore.js');
const { routeAfterSignIn, startRun } = await import('../startRun.js');

const RUN_STORAGE = 'republica-game-store';

let seed = 0;
let server = createFakeSaveServer();
let disconnect: (() => void) | null = null;

const game = () => useGameStore.getState();
const cloudRun = () => server.slot?.save as ClassicSave | undefined;
const conflict = () => useClassicCloudStore.getState().conflict;

async function connect(userId = 'ana') {
  disconnect = connectClassicCloud(userId);
  await classicCloudSettled();
}

function goAway() {
  disconnect?.();
  disconnect = null;
}

function decide() {
  const card = game().currentCard!;
  if (card.isLaw) game().resolveCongressSession(card.id, { actions: [], swingChoices: [] });
  else game().commitDecision({ kind: 'choice', cardId: card.id, choiceIndex: 0 });
  game().dismissTransition();
}

async function play(turns: number) {
  for (let turn = 0; turn < turns; turn++) {
    decide();
    await classicCloudSettled();
  }
}

/** Leaves this browser's storage aside and continues in another one. */
async function switchDevice(storage: Record<string, string> = {}): Promise<Record<string, string>> {
  goAway();
  const left = Object.fromEntries(
    [RUN_STORAGE, CLASSIC_MARK_NAME].flatMap((name) => {
      const value = localStorage.getItem(name);
      return value === null ? [] : [[name, value]];
    }),
  );
  game().resetGame();
  localStorage.clear();
  for (const [name, value] of Object.entries(storage)) localStorage.setItem(name, value);
  await useGameStore.persist.rehydrate();
  // Rehydrating is not a change the player made.
  if (storage[CLASSIC_MARK_NAME]) localStorage.setItem(CLASSIC_MARK_NAME, storage[CLASSIC_MARK_NAME]);
  return left;
}

beforeEach(() => {
  goAway();
  game().resetGame();
  localStorage.clear();
  seed = 0;
  server = createFakeSaveServer();
  api.apiGet.mockReset().mockImplementation(() => server.apiGet());
  api.apiSend.mockReset().mockImplementation((path: string, body: unknown) => server.apiSend(path, body));
  api.apiDelete.mockReset().mockImplementation((path: string) => server.apiDelete(path));
});

afterEach(goAway);

describe('classic cloud save', () => {
  it('writes once per turn, not on every change', async () => {
    await connect();
    await startRun('normal');
    game().setPresidentId('massa');
    await classicCloudSettled();
    expect(server.writes).toBe(0);
    await play(2);
    expect(server.writes).toBe(2);
    expect(cloudRun()).toMatchObject({ ticketId: 'ticket-1', config: { seed: 1, presidentId: 'massa' } });
    expect(cloudRun()?.decisions).toEqual(game().decisions);
  });

  it('never talks to the server for guests', async () => {
    await startRun('normal');
    await play(2);
    expect(api.apiGet).not.toHaveBeenCalled();
    expect(api.apiSend).not.toHaveBeenCalled();
    expect(localStorage.getItem(CLASSIC_MARK_NAME)).toBeNull();
  });

  it.each([null, 'mayor'] as const)('continues on another device and back (career: %s)', async (office) => {
    await connect();
    game().setCareerStart(office);
    await startRun('normal');
    await play(2);
    const played = game().gameState;

    const firstDevice = await switchDevice();
    expect(game().gameState).toBeNull();
    await connect();
    expect(game().gameState).toEqual(played);
    await play(1);

    await switchDevice(firstDevice);
    expect(game().decisions).toHaveLength(2);
    await connect();
    expect(game().decisions).toHaveLength(3);
    expect(conflict()).toBeNull();
    game().setCareerStart(null);
  });

  it.each(['local', 'cloud'] as const)('asks before dropping either of two runs: keeps %s', async (keep) => {
    await connect();
    await startRun('normal');
    await play(2);
    await switchDevice();
    await startRun('hard');
    await play(1);
    await connect();

    expect(conflict()).toMatchObject({
      local: { ticketId: 'ticket-2' },
      cloud: { save: { ticketId: 'ticket-1' } },
    });
    expect(cloudRun()?.ticketId).toBe('ticket-1');
    expect(game().runTicketId).toBe('ticket-2');

    resolveClassicConflict(keep);
    await classicCloudSettled();
    const kept = keep === 'local' ? 'ticket-2' : 'ticket-1';
    expect(game().runTicketId).toBe(kept);
    expect(cloudRun()?.ticketId).toBe(kept);
    expect(useClassicCloudStore.getState()).toEqual({ status: 'synced', conflict: null });
  });

  it('asks when another device took the same run somewhere else', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    const elsewhere = cloudRun()!;
    server.store({ ...elsewhere, decisions: [...elsewhere.decisions, { kind: 'timeout', cardId: 'other' }] });
    await play(1);
    expect(conflict()).not.toBeNull();
    expect(cloudRun()?.decisions.at(-1)).toEqual({ kind: 'timeout', cardId: 'other' });
    expect(game().decisions).toHaveLength(2);
  });

  it('counts another tab of the same browser as another device', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    const { revision } = server.store({ ...cloudRun(), ticketId: 'ticket-other-tab' });
    localStorage.setItem(CLASSIC_MARK_NAME, JSON.stringify({ userId: 'ana', revision, dirty: false }));
    await play(1);
    expect(conflict()).not.toBeNull();
    expect(cloudRun()?.ticketId).toBe('ticket-other-tab');
  });

  it('keeps playing without connection and catches up later', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    server.isOffline = true;
    await play(2);
    expect(useClassicCloudStore.getState().status).toBe('failed');
    expect(game().decisions).toHaveLength(3);
    server.isOffline = false;
    window.dispatchEvent(new Event('online'));
    await classicCloudSettled();
    expect(cloudRun()?.decisions).toHaveLength(3);
    expect(useClassicCloudStore.getState().status).toBe('synced');
  });

  it('recovers when the answer to a write was lost', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    api.apiSend.mockImplementationOnce(async (path: string, body: unknown) => {
      await server.apiSend(path, body);
      throw new TypeError('Failed to fetch');
    });
    await play(2);
    expect(conflict()).toBeNull();
    expect(cloudRun()?.decisions).toHaveLength(3);
  });

  it('leaves a save it cannot read untouched', async () => {
    const future = { save: { version: 2 }, revision: 'future', updatedAt: '' };
    server.slot = future;
    await connect();
    await startRun('normal');
    await play(1);
    expect(useClassicCloudStore.getState().status).toBe('failed');
    expect(server.slot).toBe(future);
    expect(game().decisions).toHaveLength(1);
  });

  it('explains a run that no longer replays and lets a new one take its place', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    server.store({ ...cloudRun(), decisions: [{ kind: 'timeout', cardId: 'removed_card' }] });
    await switchDevice();
    await connect();
    expect(game().gameState).toBeNull();
    expect(game().saveRecoveryKey).toBe('saveRecovery.incompatible');
    await startRun('normal');
    await play(1);
    expect(conflict()).toBeNull();
    expect(cloudRun()?.ticketId).toBe('ticket-2');
  });
});

describe('ending a run', () => {
  const finish = () =>
    useGameStore.setState((s) => ({
      gameState: { ...s.gameState!, isGameOver: true },
      decisions: [...s.decisions, { kind: 'timeout', cardId: 'last' }],
    }));

  it('deletes the account copy and keeps the result on screen', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    finish();
    await classicCloudSettled();
    expect(server.slot).toBeNull();
    expect(game().gameState?.isGameOver).toBe(true);
  });

  it('drops the untouched copy left on another device', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    const firstDevice = await switchDevice();
    await connect();
    finish();
    await classicCloudSettled();
    await switchDevice(firstDevice);
    expect(game().decisions).toHaveLength(1);
    await connect();
    expect(game().gameState).toBeNull();
    expect(server.slot).toBeNull();
  });

  it('replaces the old run as soon as a new one starts', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    await startRun('normal');
    await classicCloudSettled();
    expect(cloudRun()).toMatchObject({ ticketId: 'ticket-2', decisions: [] });
  });

  it('does not download over a result that may still go to the ranking', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    await switchDevice();
    await startRun('normal');
    finish();
    await connect();
    expect(game().runTicketId).toBe('ticket-2');
    expect(cloudRun()?.ticketId).toBe('ticket-1');
    game().resetGame();
    await classicCloudSettled();
    expect(game().runTicketId).toBe('ticket-1');
  });
});

describe('changing accounts on one device', () => {
  it('signing out clears the browser, not the account', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    leaveClassicCloud();
    await classicCloudSettled();
    expect(game().gameState).toBeNull();
    expect(cloudRun()?.decisions).toHaveLength(1);

    const slotOfAna = server.slot;
    server.slot = null;
    await connect('beto');
    expect(game().gameState).toBeNull();
    expect(server.slot).toBeNull();
    leaveClassicCloud();
    server.slot = slotOfAna;
    await connect();
    expect(game().decisions).toHaveLength(1);
  });

  it('a write still on its way when signing out does not delete the run later', async () => {
    await connect();
    await startRun('normal');
    let answer = () => {};
    const answered = new Promise<void>((resolve) => (answer = resolve));
    api.apiSend.mockImplementationOnce(async (path: string, body: unknown) => {
      await answered;
      return server.apiSend(path, body);
    });
    decide();
    await vi.waitFor(() => expect(api.apiSend).toHaveBeenCalled());
    leaveClassicCloud();
    answer();
    await classicCloudSettled();
    expect(cloudRun()?.decisions).toHaveLength(1);
    expect(localStorage.getItem(CLASSIC_MARK_NAME)).toBeNull();
    await connect();
    expect(game().decisions).toHaveLength(1);
  });

  it('never gives a run left by an expired session to another account', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    goAway();
    server.slot = null;
    await connect('beto');
    expect(game().gameState).toBeNull();
    expect(server.slot).toBeNull();
  });

  it('keeps a run started after the session expired for whoever signs in', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    goAway();
    server.slot = null;
    await startRun('normal');
    await play(1);
    await connect('beto');
    expect(cloudRun()?.ticketId).toBe('ticket-2');
  });

  it('follows a sign-out made in another tab, keeping what that tab stored since', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    const { state, version } = JSON.parse(localStorage.getItem(RUN_STORAGE)!);
    const guestRun = { ...state, runTicketId: 'ticket-guest', decisions: [] };
    localStorage.removeItem(CLASSIC_MARK_NAME);
    localStorage.setItem(RUN_STORAGE, JSON.stringify({ state: guestRun, version }));
    window.dispatchEvent(new StorageEvent('storage', { key: CLASSIC_MARK_NAME, newValue: null }));
    await classicCloudSettled();
    expect(game()).toMatchObject({ runTicketId: 'ticket-guest', decisions: [] });
    expect(cloudRun()?.decisions).toHaveLength(1);
  });

  it('does not bring back a run that ended while the session was expired', async () => {
    await connect();
    await startRun('normal');
    await play(1);
    goAway();
    game().resetGame();
    await connect();
    expect(game().gameState).toBeNull();
    expect(server.slot).toBeNull();
  });
});

describe('starting runs around a sign-in', () => {
  it('goes home when the account has a run to continue', async () => {
    await connect();
    await startRun('normal');
    await play(2);
    await switchDevice();
    expect(await routeAfterSignIn('ana', 'normal')).toBe('/');
    expect(game().decisions).toHaveLength(2);
    expect(cloudRun()?.ticketId).toBe('ticket-1');
  });

  it('starts a new run when there is none, also without connection', async () => {
    expect(await routeAfterSignIn('ana', 'hard')).toBe('/president');
    expect(game().runConfig?.difficulty).toBe('hard');
    await switchDevice();
    server.isOffline = true;
    expect(await routeAfterSignIn('ana', 'easy')).toBe('/president');
  });

  it('does not start over a run that arrives while waiting', async () => {
    await connect();
    await startRun('normal');
    await play(2);
    await switchDevice();
    disconnect = connectClassicCloud('ana');
    expect(await startRun('normal')).toBe(false);
    expect(game().runTicketId).toBe('ticket-1');
  });
});
