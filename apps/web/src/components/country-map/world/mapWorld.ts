import type { PinKind } from '../atlas/nationMarks.js';
import type {
  ConquestForce,
  FieldUnitType,
  PlannedRoute,
  Scar,
  WinterStage,
  WorldScene,
} from '@republica/game-engine';

export type HeroLook = 'hero' | 'hero_president' | 'hero_rebel';
/** The player's own figure, or the number of a unit. */
export type PieceId = 'hero' | number;

/** A person, column, ship or aircraft standing on one cell. */
export interface MapPiece {
  id: PieceId;
  look: HeroLook | FieldUnitType;
  side: ConquestForce;
  cell: number;
  /** What is left of a unit, from 1 to 10. */
  strength?: number;
  /** The cells it crossed the last time it moved. */
  trail?: readonly number[] | undefined;
  /** Its turn among the pieces of the same cell: the first stands in the middle, the rest beside it. */
  slot: number;
  /** It takes the player's orders. */
  isYours: boolean;
  /** It fights against the player's side. */
  isEnemy: boolean;
  /** Read out and shown under it when picked. */
  name: string;
}

const STEP_ASIDE = Math.PI / 3;

/** Which way a piece stands aside of the one in the middle of its cell. */
export function asideOf({ slot }: MapPiece): readonly [x: number, y: number] {
  if (!slot) return [0, 0];
  const angle = (slot - 1) * STEP_ASIDE + Math.PI / 8;
  return [Math.cos(angle), Math.sin(angle)];
}

export interface MapGarrison {
  province: string;
  cell: number;
  troops: number;
  force: ConquestForce;
}

/** A base, port, university or any other place where something can be done. */
export interface MapSite {
  id: string;
  kind: string;
  cell: number;
  name: string;
}

/** Another country, or one's own, marked `home`. */
export interface MapNation {
  id: string;
  name: string;
  lon: number;
  lat: number;
  /** Weight in the world, from 1 to 10. */
  power: number;
  mark: PinKind;
}

/** Something the player started there and is waiting to hear about. */
export interface MapMatter {
  cell: number;
  name: string;
}

/** Ground an armed organisation lives from. */
export interface MapZone {
  cell: number;
  side: 'resistance' | 'rebels';
  owner: string;
  /** Whether the owner is written on it: neighbouring zones share one name. */
  isNamed: boolean;
}

/** A city that a bomb has erased. */
export interface MapRuin {
  cell: number;
  name: string;
}

/** The city a missile is flying to. */
export interface MapTarget {
  cell: number;
  label: string;
}

export interface MapGoal {
  cell: number;
  route: PlannedRoute | null;
  isAttack: boolean;
  /** "2 turnos", or what the attack would cost. */
  label: string;
  /** The order is given: it is a journey and no longer a question. */
  isUnderWay?: boolean;
}

/** A journey of more than a turn, drawn until the piece arrives. */
export interface MapTrip extends MapGoal {
  id: PieceId;
}

/** Everything the living world puts on the map, the same for its 3D and its flat version. */
export interface MapWorld {
  pieces: readonly MapPiece[];
  garrisons: readonly MapGarrison[];
  sites: readonly MapSite[];
  matters: readonly MapMatter[];
  /** Every country, the most pressing first. */
  nations: readonly MapNation[];
  zones: readonly MapZone[];
  scars: readonly Scar[];
  scenes: readonly WorldScene[];
  ruins: readonly MapRuin[];
  incoming: MapTarget | null;
  /** Radioactive ash by province, from 0 to 100. */
  fallout: Readonly<Record<string, number>>;
  /** Stage of the nuclear winter: 0 while the sky is clear. */
  winter: WinterStage;
  picked: PieceId | null;
  /** Cells the picked piece can get to this turn. */
  reach: ReadonlySet<number>;
  /** Enemies the picked unit can hit this turn. */
  prey: readonly number[];
  goal: MapGoal | null;
  trips: readonly MapTrip[];
  /** What the camera should look at; it flies there when the key changes. */
  look: { cell: number; key: string };
  /** The place the card on the table is about. */
  cardCell: number | null;
  onPiece: (id: PieceId, isOrder: boolean) => void;
  onNation: (id: string) => void;
  /** `isOrder` when the player asked the picked piece to go there. */
  onCell: (cell: number, isOrder: boolean) => void;
}
