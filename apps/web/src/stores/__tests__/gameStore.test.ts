import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  dailyChallengeDate,
  drawNextCard,
  initGame,
  isDailyChallengeConfig,
  replayRun,
} from '@republica/game-engine';
import { useGameStore } from '../gameStore.js';
import { restoreGameStore } from '../restoreGameStore.js';
import { requestRunTicket } from '../../lib/runTicket.js';
import type { RunConfig, TurnDecision } from '@republica/game-engine';
import type { RunTicketResult } from '../../lib/runTicket.js';
import { trackPressAction, trackTurnCompleted } from '../../lib/analytics.js';

vi.mock('../../lib/runTicket.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../lib/runTicket.js')>()),
  requestRunTicket: vi.fn(),
}));

vi.mock('../../lib/analytics.js', () => ({
  trackTurnCompleted: vi.fn(),
  trackCrisisTriggered: vi.fn(),
  trackPressAction: vi.fn(),
}));

describe('gameStore.confirmChoice', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame();
    vi.clearAllMocks();
    vi.mocked(requestRunTicket).mockResolvedValue({ ticket: { id: 'ticket-1', seed: 42 }, error: null });
    const gameState = initGame('normal', 42, 'es');
    useGameStore.setState({
      gameState,
      currentCard: drawNextCard(gameState),
      decisions: [],
      showTransition: false,
      presidentId: 'populista',
      isCrisisExpress: false,
    });
  });

  it('ignores a second confirm while the turn transition is showing', () => {
    const { currentCard, selectChoice, confirmChoice } = useGameStore.getState();
    selectChoice(currentCard!.id, 0);
    confirmChoice();
    selectChoice(currentCard!.id, 1);
    confirmChoice();

    const { gameState, decisions } = useGameStore.getState();
    expect(decisions).toHaveLength(1);
    expect(gameState!.history).toHaveLength(1);
  });

  it.each([
    'ingeniero',
    'populista',
    'tecnocrata',
    'izquierda',
    'federal',
    'corporativo',
    'nestor',
    'cristina',
    'macri',
    'del_cano',
  ])('starts and replays as the selected president %s', async (president) => {
    await useGameStore.getState().startNewGame('normal');
    useGameStore.getState().setPresidentId(president);
    const { gameState, runConfig, currentCard, runTicketId } = useGameStore.getState();
    expect(gameState).toEqual(replayRun(runConfig!, []));
    expect(gameState?.presidentId).toBe(president);
    expect(currentCard).toEqual(drawNextCard(gameState!));
    expect(runTicketId).toBe('ticket-1');
  });

  it('synchronizes Crisis Express before the first decision and locks identity after it', async () => {
    await useGameStore.getState().startNewGame('normal');
    useGameStore.getState().setCrisisExpress(true);
    expect(useGameStore.getState().runConfig?.crisisExpress).toBe(true);
    const card = useGameStore.getState().currentCard!;
    useGameStore.getState().selectChoice(card.id, 0);
    useGameStore.getState().confirmChoice();
    const before = useGameStore.getState();
    before.setPresidentId('macri');
    before.setCrisisExpress(false);
    expect(useGameStore.getState().presidentId).toBe(before.presidentId);
    expect(useGameStore.getState().isCrisisExpress).toBe(true);
  });

  it('keeps Crisis Express out of the daily challenge', async () => {
    vi.mocked(requestRunTicket).mockResolvedValueOnce({ ticket: null, error: 'network' });
    await useGameStore.getState().startNewGame('normal', { daily: true });
    useGameStore.getState().setCrisisExpress(true);
    expect(useGameStore.getState().isCrisisExpress).toBe(false);
    expect(useGameStore.getState().runConfig?.crisisExpress).toBe(false);
  });

  it('advances only once and records each accepted decision once', async () => {
    await useGameStore.getState().startNewGame('normal');
    const card = useGameStore.getState().currentCard!;
    useGameStore.getState().selectChoice(card.id, 0);
    useGameStore.getState().confirmChoice();
    useGameStore.getState().dismissTransition();
    const after = useGameStore.getState().gameState;
    useGameStore.getState().dismissTransition();
    expect(useGameStore.getState().gameState).toBe(after);
    expect(trackTurnCompleted).toHaveBeenCalledTimes(1);
    expect(after).toEqual(replayRun(useGameStore.getState().runConfig!, useGameStore.getState().decisions));
  });

  it('records a press action on the same card, once, and replays it', async () => {
    await useGameStore.getState().startNewGame('normal');
    const { currentCard, takePressAction } = useGameStore.getState();
    takePressAction('conference');
    takePressAction('transparency');
    const acted = useGameStore.getState();
    expect(acted.decisions).toEqual([{ kind: 'press', cardId: currentCard!.id, action: 'conference' }]);
    expect(acted.currentCard).toBe(currentCard);
    expect(acted.gameState).toEqual(replayRun(acted.runConfig!, acted.decisions));
    expect(trackPressAction).toHaveBeenCalledExactlyOnceWith({ action: 'conference', turn: 1 });

    acted.selectChoice(currentCard!.id, 0);
    acted.confirmChoice();
    useGameStore.getState().takePressAction('campaign');
    expect(useGameStore.getState().decisions).toHaveLength(2);
  });

  describe('with a run of each mode', () => {
    const startMode = async (office: 'mayor' | null) => {
      useGameStore.getState().setCareerStart(office);
      await useGameStore.getState().startNewGame('normal');
    };
    const decide = () => {
      const { currentCard, commitDecision, dismissTransition } = useGameStore.getState();
      commitDecision({ kind: 'choice', cardId: currentCard!.id, choiceIndex: 0 });
      dismissTransition();
    };

    beforeEach(async () => {
      useGameStore.setState({ parkedRun: null });
      await startMode(null);
      decide();
    });

    it('parks the run of the other mode and continues it where it was', async () => {
      const classic = useGameStore.getState();
      await startMode('mayor');
      decide();
      const career = useGameStore.getState();
      expect(career.parkedRun?.decisions).toBe(classic.decisions);

      expect(career.resumeRun('classic')).toBe(true);
      const resumed = useGameStore.getState();
      expect(resumed.gameState).toEqual(classic.gameState);
      expect(resumed).toMatchObject({ runTicketId: 'ticket-1', careerStart: null });
      expect(resumed.currentCard).toEqual(classic.currentCard);
      expect(resumed.resumeRun('career')).toBe(true);
      expect(useGameStore.getState().gameState).toEqual(career.gameState);
    });

    it('replaces only the run of the mode that starts', async () => {
      await startMode('mayor');
      decide();
      const career = useGameStore.getState().decisions;
      await startMode(null);
      expect(useGameStore.getState().parkedRun?.decisions).toBe(career);
      await startMode(null);
      expect(useGameStore.getState().parkedRun?.decisions).toBe(career);
    });

    it('does not park a finished run, nor lose the other one with it', async () => {
      await startMode('mayor');
      useGameStore.setState((s) => ({ gameState: { ...s.gameState!, isGameOver: true } }));
      expect(useGameStore.getState().resumeRun('career')).toBe(false);
      expect(useGameStore.getState().resumeRun('classic')).toBe(true);
      expect(useGameStore.getState().parkedRun).toBeNull();
      expect(useGameStore.getState().resumeRun('career')).toBe(false);
    });

    it('survives a reload', async () => {
      await startMode('mayor');
      const { parkedRun } = useGameStore.getState();
      await useGameStore.persist.rehydrate();
      expect(useGameStore.getState().parkedRun).toEqual(parkedRun);
      expect(useGameStore.getState().resumeRun('classic')).toBe(true);
    });
  });

  it('ignores stale cards and invalid choices', () => {
    const card = useGameStore.getState().currentCard!;
    useGameStore.getState().selectChoice('old_card', 0);
    useGameStore.getState().selectChoice(card.id, -1);
    useGameStore.getState().selectChoice(card.id, 99);
    expect(useGameStore.getState().pendingChoiceIndex).toBeNull();
    useGameStore.getState().commitDecision({ kind: 'choice', cardId: 'old_card', choiceIndex: 0 });
    expect(useGameStore.getState().decisions).toHaveLength(0);
  });

  it('reloads during a transition into the next turn with no duplicated decision', async () => {
    await useGameStore.getState().startNewGame('normal');
    const card = useGameStore.getState().currentCard!;
    useGameStore.getState().selectChoice(card.id, 0);
    useGameStore.getState().confirmChoice();
    expect(useGameStore.getState().showTransition).toBe(true);
    const committed = useGameStore.getState();
    expect(committed.gameState).toEqual(replayRun(committed.runConfig!, committed.decisions));
    await useGameStore.persist.rehydrate();
    const restored = useGameStore.getState();
    expect(restored.showTransition).toBe(false);
    expect(restored.isAnimating).toBe(false);
    expect(restored.decisions).toHaveLength(1);
    expect(restored.gameState).toEqual(replayRun(restored.runConfig!, restored.decisions));
    expect(restored.currentCard).toEqual(drawNextCard(restored.gameState!));
  });

  it('persists decisions rather than serialized engine state and card objects', async () => {
    await useGameStore.getState().startNewGame('normal');
    const saved = JSON.parse(localStorage.getItem('republica-game-store')!);
    expect(saved.version).toBe(1);
    expect(saved.state.runConfig.seed).toBe(42);
    expect(saved.state).not.toHaveProperty('gameState');
    expect(saved.state).not.toHaveProperty('currentCard');
  });

  it('preserves preferences and reports incompatible saves instead of trusting stale cards', () => {
    const restored = restoreGameStore(
      {
        tutorialComplete: true,
        soundEnabled: false,
        language: 'en',
        personalBest: { turns: 4, score: -7 },
        gameState: { turn: 900 },
        currentCard: { id: 'removed' },
        runConfig: { seed: 42, difficulty: 'normal', presidentId: 'unknown' },
        decisions: [],
      },
      useGameStore.getState(),
    );
    expect(restored.gameState).toBeNull();
    expect(restored.currentCard).toBeNull();
    expect(restored.tutorialComplete).toBe(true);
    expect(restored.soundEnabled).toBe(false);
    expect(restored.language).toBe('en');
    expect(restored.personalBest?.score).toBe(-7);
    expect(restored.saveRecoveryKey).toBe('saveRecovery.incompatible');
  });

  it('ignores an in-flight ticket response after resetting the game', async () => {
    let finish!: (value: RunTicketResult) => void;
    vi.mocked(requestRunTicket).mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const pending = useGameStore.getState().startNewGame('hard');
    useGameStore.getState().resetGame();
    finish({ ticket: { id: 'old-ticket', seed: 123 }, error: null });
    await pending;
    expect(useGameStore.getState().gameState).toBeNull();
    expect(useGameStore.getState().runTicketId).toBeNull();
  });

  it('records why a run cannot be saved when start-run fails, and keeps it across reloads', async () => {
    vi.mocked(requestRunTicket).mockResolvedValueOnce({ ticket: null, error: 'daily_cap' });
    await useGameStore.getState().startNewGame('normal');
    const state = useGameStore.getState();
    expect(state.gameState).not.toBeNull();
    expect(state.runTicketId).toBeNull();
    expect(state.runTicketError).toBe('daily_cap');

    const restored = restoreGameStore(
      { runConfig: state.runConfig, decisions: [], runTicketError: 'daily_cap' },
      useGameStore.getInitialState(),
    );
    expect(restored.runTicketError).toBe('daily_cap');
    expect(
      restoreGameStore({ runConfig: state.runConfig, decisions: [], runTicketError: 'bogus' }, state)
        .runTicketError,
    ).toBeNull();
  });

  it('starts the daily challenge with its fixed rules and the server seed', async () => {
    const date = dailyChallengeDate();
    useGameStore.setState({ isCrisisExpress: true, scenarioId: 'corralito_2001' });
    vi.mocked(requestRunTicket).mockResolvedValueOnce({ ticket: null, error: 'network' });
    await useGameStore.getState().startNewGame('hard', { daily: true });
    expect(requestRunTicket).toHaveBeenCalledWith(true);
    const { runConfig } = useGameStore.getState();
    expect(isDailyChallengeConfig(runConfig!, date)).toBe(true);
    expect(runConfig?.presidentId).toBe('populista');
  });

  it('clears the previous ticket error when a new run gets a ticket', async () => {
    useGameStore.setState({ runTicketError: 'network' });
    await useGameStore.getState().startNewGame('normal');
    expect(useGameStore.getState().runTicketId).toBe('ticket-1');
    expect(useGameStore.getState().runTicketError).toBeNull();
  });
});

function finishedRun(config: RunConfig): TurnDecision[] {
  const decisions: TurnDecision[] = [];
  let state = replayRun(config, decisions);
  while (!state.isGameOver) {
    const card = drawNextCard(state);
    decisions.push(
      card.isLaw
        ? { kind: 'congress', cardId: card.id, decisions: { actions: [], swingChoices: [] } }
        : { kind: 'choice', cardId: card.id, choiceIndex: card.choices.length - 1 },
    );
    state = replayRun(config, decisions);
  }
  return decisions;
}

describe('gameStore.rewindLastDecision', () => {
  it('replays the run up to the last card as an unranked alternative', () => {
    const config: RunConfig = { difficulty: 'normal', seed: 1234, language: 'es' };
    const decisions = finishedRun(config);
    useGameStore.setState({
      runConfig: config,
      decisions,
      gameState: replayRun(config, decisions),
      runTicketId: 'ticket-1',
      isCounterfactual: false,
    });

    useGameStore.getState().rewindLastDecision();

    const store = useGameStore.getState();
    expect(store.gameState!.isGameOver).toBe(false);
    expect(store.decisions).toEqual(decisions.slice(0, -1));
    expect(store.currentCard!.id).toBe(decisions.at(-1)!.cardId);
    expect(store.runTicketId).toBeNull();
    expect(store.isCounterfactual).toBe(true);
  });

  it('does nothing while the run is still going', () => {
    const gameState = initGame('normal', 42, 'es');
    useGameStore.setState({ runConfig: { difficulty: 'normal', seed: 42 }, gameState, decisions: [] });
    useGameStore.getState().rewindLastDecision();
    expect(useGameStore.getState().gameState).toBe(gameState);
  });

  it('keeps the alternative mode after a reload', () => {
    const config: RunConfig = { difficulty: 'normal', seed: 42 };
    const restored = restoreGameStore(
      { runConfig: config, decisions: [], isCounterfactual: true },
      useGameStore.getState(),
    );
    expect(restored.isCounterfactual).toBe(true);
  });

  it('starts a new game outside the alternative mode', async () => {
    useGameStore.setState({ isCounterfactual: true });
    await useGameStore.getState().startNewGame('normal');
    expect(useGameStore.getState().isCounterfactual).toBe(false);
  });
});
