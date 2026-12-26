import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  GameState,
  Difficulty,
  Language,
  ScenarioId,
  CongressDecisions,
  PressAction,
  RunDecision,
  TurnDecision,
  RunConfig,
  CareerStartOffice,
  RunMode,
} from '@republica/game-engine';
import { trackCrisisTriggered, trackPressAction, trackTurnCompleted } from '../lib/analytics.js';
import { requestRunTicket } from '../lib/runTicket.js';
import type { RunTicketError } from '../lib/runTicket.js';
import {
  dailyChallengeConfig,
  dailyChallengeDate,
  initGame,
  isDailyChallengeConfig,
  drawNextCard,
  isPresidentId,
  isTurnDecision,
  pressBlock,
  resolvePress,
  resolveTurn,
  endTurn,
  replayRun,
  runModeOf,
} from '@republica/game-engine';
import type { EventCard } from '@republica/game-engine';
import { browserStorage } from '../lib/browserStorage.js';
import { restoreGameStore } from './restoreGameStore.js';
import { activeRun, parkedBeside, toStoreFields } from './runSlots.js';
import type { StoredRun } from './runSlots.js';
import { type IconName } from '../components/Icon.js';

export interface TransitionData {
  fromTurn: number;
  toTurn: number;
  statDeltas: { labelKey: string; delta: number; icon: IconName; inverse?: boolean }[];
  headlineKey: string;
  shockName?: string;
  hookKey: string;
}

export interface PersonalBest {
  turns: number;
  score: number;
}

export interface VarSnapshot {
  popularity: number;
  socialStability: number;
  marketConfidence: number;
  currencyStrength: number;
  foreignReserves: number;
  inflation: number;
  publicDeficit: number;
}

export interface GameStore {
  // State
  gameState: GameState | null;
  currentCard: EventCard | null;
  pendingCardId: string | null;
  pendingChoiceIndex: number | null;
  isAnimating: boolean;
  showCrisisScreen: boolean;
  showTransition: boolean;
  transitionData: TransitionData | null;
  tutorialStep: number;
  tutorialComplete: boolean;
  soundEnabled: boolean;
  language: Language;
  personalBest: PersonalBest | null;
  presidentId: string;
  prevVarSnapshot: VarSnapshot | null;
  crisisCountdown: number | null;
  userId: string | null;
  isCrisisExpress: boolean;
  scenarioId: ScenarioId | null;
  careerStart: CareerStartOffice | null;
  runConfig: RunConfig | null;
  runTicketId: string | null;
  runTicketError: RunTicketError | null;
  decisions: RunDecision[];
  /** The run in progress of the mode that is not on screen: classic and career keep one each. */
  parkedRun: StoredRun | null;
  saveRecoveryKey: string | null;
  isCounterfactual: boolean;

  // Actions
  resolveCongressSession: (cardId: string, decisions: CongressDecisions) => void;
  startNewGame: (difficulty: Difficulty, options?: { daily?: boolean }) => Promise<void>;
  setUserId: (id: string | null) => void;
  clearRunTicket: () => void;
  setCrisisExpress: (val: boolean) => void;
  timeoutSelection: () => void;
  selectChoice: (cardId: string, choiceIndex: number) => void;
  confirmChoice: () => void;
  commitDecision: (decision: TurnDecision) => void;
  takePressAction: (action: PressAction) => void;
  rewindLastDecision: () => void;
  dismissCrisisScreen: () => void;
  dismissTransition: () => void;
  /** Ends the run on screen. The one of the other mode stays parked. */
  resetGame: () => void;
  /** Puts the run of a mode on screen and parks the other one. Answers whether there was one to continue. */
  resumeRun: (mode: RunMode) => boolean;
  setLanguage: (lang: Language) => void;
  setSoundEnabled: (val: boolean) => void;
  completeTutorialStep: () => void;
  completeTutorial: () => void;
  updatePersonalBest: () => void;
  setPresidentId: (id: string) => void;
  setScenario: (id: ScenarioId | null) => void;
  setCareerStart: (office: CareerStartOffice | null) => void;
}

let startRequest = 0;

function initializeRun(config: RunConfig) {
  const gameState = initGame(
    config.difficulty,
    config.seed,
    config.language,
    config.scenarioId ?? undefined,
    config.presidentId,
    config.careerStart,
  );
  return { runConfig: config, gameState, currentCard: drawNextCard(gameState) };
}

function matchesCardDecision(card: EventCard, decision: TurnDecision): boolean {
  if (!isTurnDecision(decision) || decision.cardId !== card.id) return false;
  if (decision.kind === 'choice') return !card.isLaw && Boolean(card.choices[decision.choiceIndex]);
  return decision.kind !== 'congress' || Boolean(card.isLaw);
}

const HEADLINES_PER_CATEGORY = 4;
const HOOKS_PER_CATEGORY = 3;

function headlineOf(
  after: GameState,
  turn: number,
  choiceIndex: number,
  category: string,
  shockName?: string,
) {
  if (after.lastAttack?.turn === turn)
    return { headlineKey: `transition.attack.${after.lastAttack.outcome}` };
  if (shockName) return { headlineKey: 'transition.shock', shockName };
  const headline = (after.turn + choiceIndex) % HEADLINES_PER_CATEGORY;
  return { headlineKey: `transition.headline.${category}.${headline}` };
}

function buildTransitionData(
  before: GameState,
  after: GameState,
  choiceIndex: number,
  category = 'political',
  newShockName?: string,
): TransitionData {
  const deltas: TransitionData['statDeltas'] = [];

  const polDelta = after.political.popularity - before.political.popularity;
  const stabDelta = after.political.socialStability - before.political.socialStability;
  const infDelta = after.economic.inflation - before.economic.inflation;
  const mktDelta = after.economic.marketConfidence - before.economic.marketConfidence;

  if (Math.abs(polDelta) >= 1)
    deltas.push({ labelKey: 'effect.popularityDelta', delta: polDelta, icon: 'star' });
  if (Math.abs(stabDelta) >= 1)
    deltas.push({ labelKey: 'effect.stabilityDelta', delta: stabDelta, icon: 'scale' });
  if (Math.abs(infDelta) >= 1)
    deltas.push({ labelKey: 'effect.inflationDelta', delta: infDelta, icon: 'banknote', inverse: true });
  if (Math.abs(mktDelta) >= 1)
    deltas.push({ labelKey: 'effect.marketConfidenceDelta', delta: mktDelta, icon: 'trendUp' });

  return {
    fromTurn: before.turn,
    toTurn: after.turn,
    statDeltas: deltas.slice(0, 4),
    ...headlineOf(after, before.turn, choiceIndex, category, newShockName),
    hookKey: `transition.hook.${category}.${after.turn % HOOKS_PER_CATEGORY}`,
  };
}

/** Today's challenge has the same rules for everyone. */
export const isDailyRun = (config: RunConfig | null): boolean =>
  config !== null && isDailyChallengeConfig(config, dailyChallengeDate());

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      gameState: null,
      currentCard: null,
      pendingCardId: null,
      pendingChoiceIndex: null,
      isAnimating: false,
      showCrisisScreen: false,
      showTransition: false,
      transitionData: null,
      tutorialStep: 0,
      tutorialComplete: false,
      soundEnabled: true,
      language: 'es',
      personalBest: null,
      presidentId: 'populista',
      prevVarSnapshot: null,
      crisisCountdown: null,
      userId: null,
      isCrisisExpress: false,
      scenarioId: null,
      careerStart: null,
      runConfig: null,
      runTicketId: null,
      runTicketError: null,
      decisions: [],
      parkedRun: null,
      saveRecoveryKey: null,
      isCounterfactual: false,

      resolveCongressSession: (cardId, decisions) => {
        get().commitDecision({ kind: 'congress', cardId, decisions });
      },

      startNewGame: async (difficulty, { daily = false } = {}) => {
        const request = ++startRequest;
        const runConfig: RunConfig = daily
          ? dailyChallengeConfig(dailyChallengeDate(), get().presidentId, get().language)
          : {
              seed: Math.floor(Math.random() * 1_000_000),
              difficulty,
              language: get().language,
              scenarioId: get().scenarioId,
              crisisExpress: get().isCrisisExpress,
              presidentId: get().presidentId,
              ...(get().careerStart ? { careerStart: get().careerStart! } : {}),
            };
        if (runConfig.careerStart) {
          runConfig.scenarioId = null;
          runConfig.crisisExpress = false;
        }
        const { ticket, error } = runConfig.careerStart
          ? { ticket: null, error: null }
          : await requestRunTicket(daily);
        if (request !== startRequest) return;
        if (ticket) runConfig.seed = ticket.seed;
        set((state) => ({
          ...initializeRun(runConfig),
          parkedRun: parkedBeside(runModeOf(runConfig), state),
          isCrisisExpress: runConfig.crisisExpress ?? false,
          scenarioId: runConfig.scenarioId ?? null,
          runTicketId: ticket?.id ?? null,
          runTicketError: error,
          decisions: [],
          pendingCardId: null,
          pendingChoiceIndex: null,
          isAnimating: false,
          showCrisisScreen: false,
          showTransition: false,
          transitionData: null,
          prevVarSnapshot: null,
          crisisCountdown: null,
          saveRecoveryKey: null,
          isCounterfactual: false,
        }));
      },

      selectChoice: (cardId, choiceIndex) => {
        const { currentCard, gameState, showTransition, isAnimating } = get();
        if (
          !gameState ||
          gameState.isGameOver ||
          showTransition ||
          isAnimating ||
          !currentCard ||
          currentCard.id !== cardId ||
          currentCard.isLaw ||
          !Number.isInteger(choiceIndex) ||
          !currentCard.choices[choiceIndex]
        )
          return;
        set({ pendingCardId: cardId, pendingChoiceIndex: choiceIndex });
      },

      confirmChoice: () => {
        const { pendingCardId, pendingChoiceIndex } = get();
        if (pendingCardId === null || pendingChoiceIndex === null) return;
        get().commitDecision({ kind: 'choice', cardId: pendingCardId, choiceIndex: pendingChoiceIndex });
      },

      commitDecision: (decision) => {
        const { gameState, currentCard, isCrisisExpress, showTransition, isAnimating } = get();
        if (
          !gameState ||
          gameState.isGameOver ||
          !currentCard ||
          showTransition ||
          isAnimating ||
          !matchesCardDecision(currentCard, decision)
        )
          return;

        const { state: stateWithScore, choiceIndex } = resolveTurn(
          gameState,
          currentCard,
          decision,
          isCrisisExpress,
        );
        const next = endTurn(stateWithScore, isCrisisExpress);

        const newShock = next.activeShocks.find(
          (s) => !gameState.activeShocks.some((old) => old.id === s.id),
        );
        const transitionData = buildTransitionData(
          gameState,
          next,
          choiceIndex,
          currentCard.category,
          newShock?.name,
        );

        trackTurnCompleted({
          turn_number: gameState.turn,
          event_category: currentCard.category,
          choice_index: choiceIndex,
        });
        const newCrisis = next.activeCrises.find(
          (crisis) => !gameState.activeCrises.some((old) => old.type === crisis.type),
        );
        if (newCrisis) trackCrisisTriggered({ crisis_type: newCrisis.type, turn: next.turn });
        const activeCrisis = next.activeCrises[0];

        set({
          gameState: next,
          decisions: [...get().decisions, decision],
          pendingCardId: null,
          pendingChoiceIndex: null,
          isAnimating: true,
          showTransition: true,
          transitionData,
          showCrisisScreen: Boolean(newCrisis) && !next.isGameOver,
          prevVarSnapshot: {
            popularity: gameState.political.popularity,
            socialStability: gameState.political.socialStability,
            marketConfidence: gameState.economic.marketConfidence,
            currencyStrength: gameState.economic.currencyStrength,
            foreignReserves: gameState.economic.foreignReserves,
            inflation: gameState.economic.inflation,
            publicDeficit: gameState.economic.publicDeficit,
          },
          crisisCountdown: activeCrisis
            ? Math.max(0, activeCrisis.turnsToResolve - activeCrisis.turnsActive)
            : null,
        });
      },

      takePressAction: (action) => {
        const { gameState, currentCard, isCrisisExpress, showTransition, isAnimating, decisions } = get();
        if (!gameState || gameState.isGameOver || !currentCard || showTransition || isAnimating) return;
        if (pressBlock(gameState, currentCard)) return;
        const decision = { kind: 'press' as const, cardId: currentCard.id, action };
        set({
          gameState: resolvePress(gameState, currentCard, decision, isCrisisExpress),
          decisions: [...decisions, decision],
        });
        trackPressAction({ action, turn: gameState.turn });
      },

      dismissTransition: () => {
        const { gameState, showTransition } = get();
        if (!gameState || !showTransition) return;

        set({
          currentCard: gameState.isGameOver ? null : drawNextCard(gameState),
          isAnimating: false,
          showTransition: false,
          transitionData: null,
        });
      },

      dismissCrisisScreen: () => set({ showCrisisScreen: false }),

      rewindLastDecision: () => {
        const { runConfig, decisions, gameState } = get();
        if (!runConfig || !gameState?.isGameOver || decisions.length === 0) return;
        const kept = decisions.slice(0, -1);
        const rewound = replayRun(runConfig, kept);
        set({
          gameState: rewound,
          currentCard: drawNextCard(rewound),
          decisions: kept,
          runTicketId: null,
          runTicketError: null,
          isCounterfactual: true,
          pendingCardId: null,
          pendingChoiceIndex: null,
          isAnimating: false,
          showCrisisScreen: false,
          showTransition: false,
          transitionData: null,
          prevVarSnapshot: null,
          crisisCountdown: null,
        });
      },

      resetGame: () => {
        startRequest++;
        set({
          runConfig: null,
          runTicketId: null,
          runTicketError: null,
          decisions: [],
          gameState: null,
          currentCard: null,
          pendingCardId: null,
          pendingChoiceIndex: null,
          isAnimating: false,
          showCrisisScreen: false,
          showTransition: false,
          transitionData: null,
          prevVarSnapshot: null,
          crisisCountdown: null,
          saveRecoveryKey: null,
          isCounterfactual: false,
        });
      },

      resumeRun: (mode) => {
        const state = get();
        const active = activeRun(state);
        if (active && runModeOf(active.config) === mode) return !state.gameState?.isGameOver;
        const { parkedRun } = state;
        if (!parkedRun || runModeOf(parkedRun.config) !== mode) return false;
        const restored = restoreGameStore(toStoreFields(parkedRun), state);
        if (restored.saveRecoveryKey) return false;
        startRequest++;
        set({ ...restored, parkedRun: parkedBeside(mode, state) });
        return true;
      },

      setLanguage: (lang) => {
        browserStorage.setItem('language', lang);
        set({ language: lang });
      },

      setSoundEnabled: (val) => set({ soundEnabled: val }),

      completeTutorialStep: () => set((s) => ({ tutorialStep: s.tutorialStep + 1 })),

      completeTutorial: () => set({ tutorialComplete: true }),

      updatePersonalBest: () => {
        const { gameState, personalBest } = get();
        if (!gameState) return;
        const current = { turns: gameState.turn, score: gameState.score };
        if (!personalBest || current.score > personalBest.score) {
          set({ personalBest: current });
        }
      },

      setPresidentId: (id: string) => {
        if (!isPresidentId(id)) return;
        const { runConfig, gameState, decisions } = get();
        if (gameState && !gameState.isGameOver && decisions.length > 0) return;
        set({
          presidentId: id,
          ...(runConfig && gameState?.turn === 1 && decisions.length === 0
            ? initializeRun({ ...runConfig, presidentId: id })
            : {}),
        });
      },

      setScenario: (id: ScenarioId | null) => set({ scenarioId: id }),
      setCareerStart: (office) => set({ careerStart: office }),

      setUserId: (id: string | null) => set({ userId: id }),

      clearRunTicket: () => set({ runTicketId: null }),

      setCrisisExpress: (val: boolean) => {
        const { runConfig, gameState, decisions } = get();
        if (val && (runConfig?.careerStart || isDailyRun(runConfig))) return;
        if (gameState && !gameState.isGameOver && decisions.length > 0) return;
        set({
          isCrisisExpress: val,
          ...(runConfig && gameState?.turn === 1 && decisions.length === 0
            ? { runConfig: { ...runConfig, crisisExpress: val } }
            : {}),
        });
      },

      timeoutSelection: () => {
        const { currentCard } = get();
        if (!currentCard) return;
        get().commitDecision({ kind: 'timeout', cardId: currentCard.id });
      },
    }),
    {
      name: 'republica-game-store',
      version: 1,
      storage: createJSONStorage(() => browserStorage),
      migrate: (saved) => saved as GameStore,
      merge: restoreGameStore,
      partialize: (s) => ({
        tutorialComplete: s.tutorialComplete,
        tutorialStep: s.tutorialStep,
        soundEnabled: s.soundEnabled,
        language: s.language,
        runConfig: s.runConfig,
        runTicketId: s.runTicketId,
        runTicketError: s.runTicketError,
        decisions: s.decisions,
        parkedRun: s.parkedRun,
        personalBest: s.personalBest,
        presidentId: s.presidentId,
        isCrisisExpress: s.isCrisisExpress,
        careerStart: s.careerStart,
        isCounterfactual: s.isCounterfactual,
      }),
    },
  ),
);
