import { create } from 'zustand';
import {
  applyConquestMove,
  applyWorldAction,
  createConquestGame,
  newConquestRecord,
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
  WorldAction,
} from '@republica/game-engine';
import { browserStorage } from '../../lib/browserStorage.js';
import { trackGameStarted } from '../../lib/analytics.js';
import { markLocalChange } from './cloud/syncMark.js';
import { isSidePanelLayout } from './layout.js';
import { changeTroopOrder, startTroopOrder } from './orders/troopOrder.js';
import type { TroopOrderControls } from './orders/troopOrder.js';
import type { TroopOrder } from '../../components/country-map/orders/mapOrders.js';
import { useWorldStore } from './world/worldStore.js';
import { clearEmblem } from './politics/emblem/emblemStore.js';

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

interface ConquestStore extends TroopOrderControls {
  game: ConquestState | null;
  /** The moves played so far; null in games from before moves were recorded. */
  record: ConquestRecord | null;
  selected: string | null;
  order: TroopOrder | null;
  start: (options: ConquestOptions, ticket?: ConquestTicket | null) => void;
  act: (action: ConquestAction) => void;
  /** Gives an order of the living world; those games are not recorded for the ranking. */
  command: (action: WorldAction) => void;
  endTurn: () => void;
  select: (id: string | null) => void;
  abandon: () => void;
  /** Replaces the game with one that is already in the cloud. */
  load: (save: ConquestSave) => void;
  /** Drops the game from this browser only. */
  clear: () => void;
}

/** What belongs to the game being left, and not to the next one. */
function forgetGame() {
  clearEmblem();
  useWorldStore.getState().reset();
}

export const useConquestStore = create<ConquestStore>((set, get) => {
  const update = (save: ConquestSave | null) => {
    persist(save);
    markLocalChange();
    set({ ...(save ?? NO_SAVE), order: null });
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
    order: null,
    start: (options, ticket = null) => {
      trackGameStarted({
        difficulty: options.warMode ? 'war' : 'peace',
        president: options.character ?? options.scenarioId ?? 'none',
        mode: 'conquest',
      });
      const seed = ticket?.seed ?? Math.floor(Date.now() % 2147483647);
      const game = createConquestGame(seed, options);
      update({ game, record: game.world ? null : newConquestRecord(options, ticket?.id) });
      forgetGame();
      set({ selected: isSidePanelLayout() ? game.player.home : null });
    },
    act: play,
    command: (action) => {
      const { game } = get();
      const next = game && applyWorldAction(game, action);
      if (next && next !== game) update({ game: next, record: null });
    },
    endTurn: () => play({ type: 'end_turn' }),
    select: (selected) => set({ selected, order: null }),
    startOrder: (from, unit) => {
      const { game } = get();
      const order = game && startTroopOrder(game, from, unit);
      if (order) set({ selected: from, order });
    },
    updateOrder: (change) => {
      const { game, order } = get();
      if (game && order) set({ order: changeTroopOrder(game, order, change) });
    },
    giveOrder: (to) => {
      const { order, act } = get();
      if (!order) return;
      act({ type: 'move_troops', to, ...order });
      set({ selected: isSidePanelLayout() ? to : null });
    },
    cancelOrder: () => set({ order: null }),
    abandon: () => {
      forgetGame();
      update(null);
      set({ selected: null });
    },
    load: (save) => {
      if (save.game.seed !== get().game?.seed) forgetGame();
      persist(save);
      set({ ...save, selected: null, order: null });
    },
    clear: () => {
      forgetGame();
      persist(null);
      set({ ...NO_SAVE, selected: null, order: null });
    },
  };
});
