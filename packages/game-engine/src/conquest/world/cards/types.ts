import type { ConquestEventChoice, ConquestState } from '../../types.js';
import type { AtomShift } from '../atom/state.js';
import type { WorldError } from '../errors.js';
import type { PlaceKind, Terrain } from '../grid.js';
import type { AbroadShift, FieldUnitType, JailShift, WorldCard } from '../types.js';

export interface WorldOption {
  id: string;
  /** Shown on the button; felt where the card happens, unless told otherwise. */
  effect?: ConquestEventChoice;
  /** Felt in the player's own province instead. */
  isAtHome?: boolean;
  /** A force the state sends to the place. */
  sends?: FieldUnitType;
  /** How it changes the relation with the country on the card. */
  ties?: number;
  /** Rungs up or down the quarrel with the country on the card. */
  tension?: number;
  science?: number;
  /** What it does to the nuclear side of the world. */
  atom?: AtomShift;
  /** Chance from 0 to 1 that it goes well, when it can also go badly. */
  chance?: number;
  /** What it brings when it goes well, for an answer that can go badly. */
  prize?: ConquestEventChoice;
  /** Turns behind bars when it goes badly. */
  prison?: number;
  /** What it does to a sentence. */
  jail?: JailShift;
  /** What it does to the player's name in the country on the card. */
  abroad?: AbroadShift;
  /** The card this answer brings back some turns later. */
  leadsTo?: { card: string; turns: number };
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
  /** For the end of a story: whether it still makes sense for who the player is now. */
  fits?: (state: ConquestState) => boolean;
}

/** Why something can come up this turn, where it happens and what it names. */
export interface Occasion extends Pick<WorldCard, 'cell' | 'nation' | 'faith'> {
  weight: number;
}

/** A card that comes up on its own because of how things are. */
export interface Moment extends WorldCardDefinition {
  arise: (state: ConquestState) => Occasion | null;
  /** It tells of a first time, so it comes up once a game. */
  isOnce?: boolean;
  /** It belongs to life behind bars, where no other moment reaches. */
  isInside?: boolean;
}
