import { create } from 'zustand';
import type {
  CongressDecisions,
  Difficulty,
  EventCard,
  GameState,
  Language,
  RunConfig,
  TurnDecision,
} from '@republica/game-engine';
import { drawNextCard, endTurn, replayRun, resolveTurn } from '@republica/game-engine';

const REWIND_TURNS = 3;

interface MobileGameStore {
  gameState: GameState | null;
  currentCard: EventCard | null;
  pendingCardId: string | null;
  pendingChoiceIndex: number | null;
  isAnimating: boolean;
  runConfig: RunConfig | null;
  decisions: TurnDecision[];
  language: Language;

  startNewGame: (difficulty: Difficulty, seed?: number) => void;
  selectChoice: (cardId: string, choiceIndex: number) => void;
  confirmChoice: () => void;
  resolveCongressSession: (decisions: CongressDecisions) => void;
  commitDecision: (decision: TurnDecision) => void;
  advanceTurnAction: () => void;
  rewindRun: () => void;
  resetGame: () => void;
}

const IDLE_TURN = { pendingCardId: null, pendingChoiceIndex: null, isAnimating: false };

function restoreRun(runConfig: RunConfig, decisions: TurnDecision[]) {
  const gameState = replayRun(runConfig, decisions);
  return { ...IDLE_TURN, runConfig, decisions, gameState, currentCard: drawNextCard(gameState) };
}

const decisionsAfterRewind = (decisions: TurnDecision[]) => decisions.slice(0, -REWIND_TURNS);

export const turnAfterRewind = (decisions: TurnDecision[]) => decisionsAfterRewind(decisions).length + 1;

export const useMobileGameStore = create<MobileGameStore>((set, get) => ({
  ...IDLE_TURN,
  gameState: null,
  currentCard: null,
  runConfig: null,
  decisions: [],
  language: 'es',

  startNewGame: (difficulty, seed = Math.floor(Math.random() * 1_000_000)) =>
    set(restoreRun({ difficulty, seed, language: get().language }, [])),

  selectChoice: (cardId, choiceIndex) => {
    set({ pendingCardId: cardId, pendingChoiceIndex: choiceIndex });
  },

  confirmChoice: () => {
    const { pendingCardId, pendingChoiceIndex } = get();
    if (pendingCardId === null || pendingChoiceIndex === null) return;
    get().commitDecision({ kind: 'choice', cardId: pendingCardId, choiceIndex: pendingChoiceIndex });
  },

  resolveCongressSession: (decisions) => {
    const { currentCard } = get();
    if (currentCard) get().commitDecision({ kind: 'congress', cardId: currentCard.id, decisions });
  },

  commitDecision: (decision) => {
    const { gameState, currentCard, isAnimating, decisions } = get();
    if (!gameState || gameState.isGameOver || !currentCard || isAnimating) return;
    set({
      ...IDLE_TURN,
      gameState: resolveTurn(gameState, currentCard, decision).state,
      decisions: [...decisions, decision],
      isAnimating: true,
    });
  },

  advanceTurnAction: () => {
    const { gameState, isAnimating } = get();
    if (!gameState || !isAnimating) return;
    const next = endTurn(gameState);
    set({ gameState: next, currentCard: next.isGameOver ? null : drawNextCard(next), isAnimating: false });
  },

  rewindRun: () => {
    const { runConfig, decisions, gameState } = get();
    if (!runConfig || !gameState?.isGameOver) return;
    set(restoreRun(runConfig, decisionsAfterRewind(decisions)));
  },

  resetGame: () =>
    set({ ...IDLE_TURN, gameState: null, currentCard: null, runConfig: null, decisions: [] }),
}));
