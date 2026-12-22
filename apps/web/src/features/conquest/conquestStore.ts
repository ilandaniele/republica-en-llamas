import { create } from 'zustand';
import {
  CONQUEST_PROVINCE_IDS,
  applyConquestAction,
  createConquestGame,
  endConquestTurn,
  withCareerDefaults,
  withEconomyDefaults,
} from '@republica/game-engine';
import type { ConquestAction, ConquestOptions, ConquestState } from '@republica/game-engine';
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
    return withEconomyDefaults({ ...parsed, player: withCareerDefaults(parsed.player) });
  } catch {
    return null;
  }
}

function persist(game: ConquestState | null) {
  if (game) browserStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify(game));
  else browserStorage.removeItem(CONQUEST_SAVE_KEY);
}

interface ConquestStore {
  game: ConquestState | null;
  selected: string | null;
  start: (options: ConquestOptions, seed?: number) => void;
  act: (action: ConquestAction) => void;
  endTurn: () => void;
  select: (id: string | null) => void;
  abandon: () => void;
}

export const useConquestStore = create<ConquestStore>((set, get) => {
  const update = (game: ConquestState) => {
    persist(game);
    set({ game });
  };
  return {
    game: loadConquestSave(),
    selected: null,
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
    select: (selected) => set({ selected }),
    abandon: () => {
      persist(null);
      set({ game: null, selected: null });
    },
  };
});
