import { create } from 'zustand';

export const ACTION_GROUPS = [
  'jail',
  'work',
  'people',
  'politics',
  'government',
  'force',
  'shadow',
  'care',
  'move',
] as const;
/** The kinds of things the player can spend an action on. */
export type ActionGroup = (typeof ACTION_GROUPS)[number];

/** The drawers of the living world, in the order of its menu. */
export const WORLD_PANELS = ['self', 'paper', 'forces', 'science', 'nations', 'government'] as const;
export type WorldPanelId = (typeof WORLD_PANELS)[number];
/** What can be open over the map: a drawer of the menu or one opened from somewhere else. */
export type OpenPanel = WorldPanelId | 'help' | 'campaign' | 'options' | 'actions' | 'turn' | 'province';

/** What the player holds on the map: their own figure or one of the units they command. */
export type Piece = 'hero' | number;

interface WorldUiStore {
  piece: Piece | null;
  /** The cell the picked piece would head for, waiting for a confirmation. */
  goal: number | null;
  panel: OpenPanel | null;
  /** Where the map was last asked to go; `take` changes even when the cell does not. */
  look: { cell: number; take: number } | null;
  /** The kind of actions the player looked at last. */
  group: ActionGroup | null;
  /** The country open in the globe. */
  nation: string | null;
  pick: (piece: Piece | null) => void;
  aim: (goal: number | null) => void;
  lookAt: (cell: number) => void;
  open: (panel: OpenPanel | null) => void;
  showGroup: (group: ActionGroup) => void;
  visitNation: (nation: string | null) => void;
  reset: () => void;
}

const START = { piece: 'hero', goal: null, panel: null, look: null, group: null, nation: null } as const;

/** Closes the drawer and leaves a piece in hand with the map over it, heading somewhere or not. */
export function showOnMap(piece: Piece, cell: number, goal: number | null = null) {
  const { pick, aim, lookAt, open } = useWorldStore.getState();
  pick(piece);
  if (goal !== null) aim(goal);
  lookAt(cell);
  open(null);
}

/** What is open and picked on screen: nothing here is part of the saved game. */
export const useWorldStore = create<WorldUiStore>((set) => ({
  ...START,
  pick: (piece) => set({ piece, goal: null }),
  aim: (goal) => set({ goal }),
  lookAt: (cell) => set(({ look }) => ({ look: { cell, take: (look?.take ?? 0) + 1 } })),
  open: (panel) => set({ panel }),
  showGroup: (group) => set({ group }),
  visitNation: (nation) => set(nation ? { nation, panel: 'nations' } : { nation }),
  reset: () => set(START),
}));
