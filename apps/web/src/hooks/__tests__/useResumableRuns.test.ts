import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useGameStore } from '../../stores/gameStore.js';
import { useResumableRuns } from '../useResumableRuns.js';

vi.mock('../../lib/runTicket.js', async (original) => ({
  ...(await original<object>()),
  requestRunTicket: vi.fn(async () => ({ ticket: { id: 'ticket', seed: 7 }, error: null })),
}));

const game = () => useGameStore.getState();

async function start(office: 'governor' | null) {
  game().setCareerStart(office);
  await game().startNewGame('normal');
}

afterEach(() => {
  cleanup();
  game().resetGame();
  useGameStore.setState({ parkedRun: null, careerStart: null });
});

describe('useResumableRuns', () => {
  it('lists a run per mode, always in the same order', async () => {
    const { result } = renderHook(useResumableRuns);
    expect(result.current).toEqual([]);
    game().setPresidentId('massa');
    await act(async () => {
      await start(null);
      await start('governor');
    });
    const classic = { mode: 'classic', turn: 1, presidentId: 'massa', office: 'president' };
    const career = { mode: 'career', turn: 1, office: 'governor', difficulty: 'normal', scenarioId: null };
    expect(result.current).toMatchObject([
      { ...classic, isActive: false },
      { ...career, isActive: true },
    ]);
    act(() => void game().resumeRun('classic'));
    expect(result.current).toMatchObject([
      { ...classic, isActive: true },
      { ...career, isActive: false },
    ]);
  });

  it('leaves out finished runs and the ones this version cannot replay', async () => {
    await start(null);
    await start('governor');
    useGameStore.setState((s) => ({
      gameState: { ...s.gameState!, isGameOver: true },
      parkedRun: { ...s.parkedRun!, decisions: [{ kind: 'timeout', cardId: 'removed_card' }] },
    }));
    const { result } = renderHook(useResumableRuns);
    expect(result.current).toEqual([]);
  });
});
