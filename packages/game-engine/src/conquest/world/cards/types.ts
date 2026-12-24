import type { ConquestEventChoice, ConquestState } from '../../types.js';
import type { WorldError } from '../errors.js';
import type { PlaceKind, Terrain } from '../grid.js';
import type { WorldCard } from '../types.js';

export interface WorldOption {
  id: string;
  /** Shown on the button; felt where the card happens, unless told otherwise. */
  effect?: ConquestEventChoice;
  /** Felt in the player's own province instead. */
  isAtHome?: boolean;
  error?: (state: ConquestState, card: WorldCard) => WorldError | null;
  /** What it does beyond the listed effect. */
  apply?: (state: ConquestState, card: WorldCard) => ConquestState;
}

/** Where the player just arrived. */
export interface Spot {
  cell: number;
  kind: PlaceKind | 'city' | null;
  terrain: Terrain;
}

export interface WorldCardDefinition {
  id: string;
  options: readonly WorldOption[];
  /** For encounters: how likely it is on a spot, 0 when it makes no sense there. */
  when?: (state: ConquestState, spot: Spot) => number;
}
