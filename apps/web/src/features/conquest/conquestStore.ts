import { create } from 'zustand';
import {
  applyConquestMove,
  conquestSetupRecord,
  createConquestGame,
  commandedUnits,
  movableTroops,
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
  UnitType,
} from '@republica/game-engine';
import { browserStorage } from '../../lib/browserStorage.js';
import { trackGameStarted } from '../../lib/analytics.js';
import { markLocalChange } from './cloud/syncMark.js';
import { clearEmblem } from './politics/emblem/emblemStore.js';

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

/** Troops picked on the map, waiting for a destination. */
export interface TroopOrder {
  from: string;
  unit: UnitType;
  amount: number;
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
  order: TroopOrder | null;
  start: (options: ConquestOptions, ticket?: ConquestTicket | null) => void;
  act: (action: ConquestAction) => void;
  endTurn: () => void;
  select: (id: string | null) => void;
  /** Picks troops of a province to send somewhere, all the player can move of one type. */
  startOrder: (from: string, unit?: UnitType) => void;
  updateOrder: (change: Partial<Pick<TroopOrder, 'unit' | 'amount'>>) => void;
  giveOrder: (to: string) => void;
  cancelOrder: () => void;
  abandon: () => void;
  /** Replaces the game with one that is already in the cloud. */
  load: (save: ConquestSave) => void;
  /** Drops the game from this browser only. */
  clear: () => void;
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
        president: 'none',
        mode: 'conquest',
      });
      const seed = ticket?.seed ?? Math.floor(Date.now() % 2147483647);
      const game = createConquestGame(seed, options);
      const record = { ticketId: ticket?.id ?? null, setup: conquestSetupRecord(options), moves: [] };
      update({ game, record });
      clearEmblem();
      set({ selected: isSidePanelLayout() ? game.player.home : null });
    },
    act: play,
    endTurn: () => play({ type: 'end_turn' }),
    select: (selected) => set({ selected, order: null }),
    startOrder: (from, named) => {
      const { game } = get();
      if (!game) return;
      const unit = named ?? commandedUnits(game, from).find((type) => movableTroops(game, from, type) > 0);
      if (unit) set({ selected: from, order: { from, unit, amount: movableTroops(game, from, unit) } });
    },
    updateOrder: ({ unit, amount }) => {
      const { game, order } = get();
      if (!game || !order) return;
      const type = unit ?? order.unit;
      set({ order: { ...order, unit: type, amount: amount ?? movableTroops(game, order.from, type) } });
    },
    giveOrder: (to) => {
      const { order, act } = get();
      if (!order) return;
      act({ type: 'move_troops', to, ...order });
      set({ selected: isSidePanelLayout() ? to : null });
    },
    cancelOrder: () => set({ order: null }),
    abandon: () => {
      clearEmblem();
      update(null);
      set({ selected: null });
    },
    load: (save) => {
      if (save.game.seed !== get().game?.seed) clearEmblem();
      persist(save);
      set({ ...save, selected: null, order: null });
    },
    clear: () => {
      clearEmblem();
      persist(null);
      set({ ...NO_SAVE, selected: null, order: null });
    },
  };
});
