import { create } from 'zustand';
import {
  applyConquestMove,
  conquestSetupRecord,
  createConquestGame,
  parseConquestSave,
  recordConquestMove,
} from '@republica/game-engine';
import type {
  ConquestAction,
  ConquestMove,
  ConquestOptions,
  ConquestRecord,
  ConquestSave,
  ConquestState,
} from '@republica/game-engine';
import { browserStorage } from '../../lib/browserStorage.js';
import { trackGameStarted } from '../../lib/analytics.js';
import { markLocalChange } from './cloud/syncMark.js';

const SIDE_PANEL_QUERY = '(min-width: 1024px)';

function isSidePanelLayout(): boolean {
  return typeof window.matchMedia !== 'function' || window.matchMedia(SIDE_PANEL_QUERY).matches;
}

export const CONQUEST_SAVE_KEY = 'conquest.save.v1';

export function loadConquestSave(): ConquestSave | null {
  try {
    return parseConquestSave(JSON.parse(browserStorage.getItem(CONQUEST_SAVE_KEY) ?? 'null'));
  } catch {
    return null;
  }
}

function persist(save: ConquestSave | null) {
  if (save) browserStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify(save));
  else browserStorage.removeItem(CONQUEST_SAVE_KEY);
}

const NO_SAVE = { game: null, record: null };

/** A server-issued seed: the only games the ranking accepts. */
export interface ConquestTicket {
  id: string;
  seed: number;
}

interface ConquestStore {
  game: ConquestState | null;
  /** The moves played so far; null in games from before moves were recorded. */
  record: ConquestRecord | null;
  selected: string | null;
  start: (options: ConquestOptions, ticket?: ConquestTicket | null) => void;
  act: (action: ConquestAction) => void;
  endTurn: () => void;
  select: (id: string | null) => void;
  abandon: () => void;
  /** Replaces the game with one that is already in the cloud. */
  load: (save: ConquestSave) => void;
}

export const useConquestStore = create<ConquestStore>((set, get) => {
  const update = (save: ConquestSave | null) => {
    persist(save);
    markLocalChange();
    set(save ?? NO_SAVE);
  };
  const play = (move: ConquestMove) => {
    const { game, record } = get();
    if (!game) return;
    const next = applyConquestMove(game, move);
    if (next !== game) update({ game: next, record: recordConquestMove(record, move) });
  };
  return {
    ...(loadConquestSave() ?? NO_SAVE),
    selected: null,
    start: (options, ticket = null) => {
      trackGameStarted({
        difficulty: options.warMode ? 'war' : 'peace',
        president: 'none',
        mode: 'conquest',
      });
      const seed = ticket?.seed ?? Math.floor(Date.now() % 2147483647);
      const game = createConquestGame(seed, options);
      const record = { ticketId: ticket?.id ?? null, setup: conquestSetupRecord(options), moves: [] };
      update({ game, record });
      set({ selected: isSidePanelLayout() ? game.player.home : null });
    },
    act: play,
    endTurn: () => play({ type: 'end_turn' }),
    select: (selected) => set({ selected }),
    abandon: () => {
      update(null);
      set({ selected: null });
    },
    load: (save) => {
      persist(save);
      set({ ...save, selected: null });
    },
  };
});
