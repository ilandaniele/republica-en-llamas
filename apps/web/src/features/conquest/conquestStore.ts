import { create } from 'zustand';
import {
  CONQUEST_PROVINCE_IDS,
  applyConquestAction,
  createConquestGame,
  commandedUnits,
  endConquestTurn,
  movableTroops,
  withCareerDefaults,
  withEconomyDefaults,
  withForceDefaults,
} from '@republica/game-engine';
import type { ConquestAction, ConquestOptions, ConquestState, UnitType } from '@republica/game-engine';
import { browserStorage } from '../../lib/browserStorage.js';
import { trackGameStarted } from '../../lib/analytics.js';

const SIDE_PANEL_QUERY = '(min-width: 1024px)';

function isSidePanelLayout(): boolean {
  return typeof window.matchMedia !== 'function' || window.matchMedia(SIDE_PANEL_QUERY).matches;
}

export const CONQUEST_SAVE_KEY = 'conquest.save.v1';

function isConquestSave(value: unknown): value is ConquestState {
  if (!value || typeof value !== 'object') return false;
  const save = value as Partial<ConquestState>;
  return (
    save.version === 1 &&
    typeof save.seed === 'number' &&
    !!save.player &&
    !!save.provinces &&
    CONQUEST_PROVINCE_IDS.every((id) => id in save.provinces!)
  );
}

export function loadConquestSave(): ConquestState | null {
  try {
    const parsed: unknown = JSON.parse(browserStorage.getItem(CONQUEST_SAVE_KEY) ?? 'null');
    if (!isConquestSave(parsed)) return null;
    return withForceDefaults(withEconomyDefaults({ ...parsed, player: withCareerDefaults(parsed.player) }));
  } catch {
    return null;
  }
}

function persist(game: ConquestState | null) {
  if (game) browserStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify(game));
  else browserStorage.removeItem(CONQUEST_SAVE_KEY);
}

/** Troops picked on the map, waiting for a destination. */
export interface TroopOrder {
  from: string;
  unit: UnitType;
  amount: number;
}

interface ConquestStore {
  game: ConquestState | null;
  selected: string | null;
  order: TroopOrder | null;
  start: (options: ConquestOptions, seed?: number) => void;
  act: (action: ConquestAction) => void;
  endTurn: () => void;
  select: (id: string | null) => void;
  /** Picks troops of a province to send somewhere, all the player can move of one type. */
  startOrder: (from: string, unit?: UnitType) => void;
  updateOrder: (change: Partial<Pick<TroopOrder, 'unit' | 'amount'>>) => void;
  giveOrder: (to: string) => void;
  cancelOrder: () => void;
  abandon: () => void;
}

export const useConquestStore = create<ConquestStore>((set, get) => {
  const update = (game: ConquestState) => {
    persist(game);
    set({ game, order: null });
  };
  return {
    game: loadConquestSave(),
    selected: null,
    order: null,
    start: (options, seed = Math.floor(Date.now() % 2147483647)) => {
      trackGameStarted({
        difficulty: options.warMode ? 'war' : 'peace',
        president: 'none',
        mode: 'conquest',
      });
      const game = createConquestGame(seed, options);
      update(game);
      set({ selected: isSidePanelLayout() ? game.player.home : null });
    },
    act: (action) => {
      const { game } = get();
      if (game) update(applyConquestAction(game, action));
    },
    endTurn: () => {
      const { game } = get();
      if (game) update(endConquestTurn(game));
    },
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
      persist(null);
      set({ game: null, selected: null, order: null });
    },
  };
});
