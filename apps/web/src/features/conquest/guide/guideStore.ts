import { create } from 'zustand';
import type { ConquestState } from '@republica/game-engine';
import { browserStorage } from '../../../lib/browserStorage.js';

const SEEN = 'conquest.guide.seen';

/** The guided turn, in order. */
export const GUIDE_STEPS = ['country', 'yours', 'actions', 'end', 'done'] as const;
export type GuideStep = (typeof GUIDE_STEPS)[number];

interface GuideStore {
  step: GuideStep | null;
  /** How the game was when the step came up, to notice that the player did what it asks. */
  from: ConquestState | null;
  start: (game: ConquestState) => void;
  next: (game: ConquestState) => void;
  /** Moves on by itself once the action is spent or the turn is over. */
  follow: (game: ConquestState) => void;
  close: () => void;
}

/** Whether this browser has already gone through the guided turn, or skipped it. */
export const hasSeenGuide = () => browserStorage.getItem(SEEN) !== null;

export const useGuideStore = create<GuideStore>((set, get) => ({
  step: null,
  from: null,
  start: (from) => set({ step: GUIDE_STEPS[0], from }),
  next: (from) => {
    const following = GUIDE_STEPS[GUIDE_STEPS.indexOf(get().step!) + 1];
    if (following) set({ step: following, from });
    else get().close();
  },
  follow: (game) => {
    const { step, from, next } = get();
    if (!from) return;
    const hasEnded = game.turn > from.turn;
    const hasActed = hasEnded || game.actionPoints < from.actionPoints;
    if ((step === 'actions' && hasActed) || (step === 'end' && hasEnded)) next(game);
  },
  close: () => {
    browserStorage.setItem(SEEN, '1');
    set({ step: null, from: null });
  },
}));
