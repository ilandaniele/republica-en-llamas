import type { UnitType } from '../types.js';
import type { FieldUnitType } from './types.js';

export type Domain = 'land' | 'sea' | 'air';

export interface UnitProfile {
  domain: Domain;
  /** Movement points a turn: an open cell costs two, a road one. */
  moves: number;
  /** Cells it can hit from; 1 means it has to touch the enemy. */
  range: number;
  attack: number;
  defense: number;
  /** Funds to raise one. */
  cost: number;
  /** Technology it needs before it can be raised. */
  tech?: string;
  /** Can hold the city it enters. */
  holds: boolean;
  /** Troops of the province's garrison it is worth. */
  garrison?: UnitType;
}

export const MAX_STRENGTH = 10;

export const UNIT_PROFILES: Record<FieldUnitType, UnitProfile> = {
  infantry: {
    domain: 'land',
    moves: 12,
    range: 1,
    attack: 20,
    defense: 22,
    cost: 10,
    holds: true,
    garrison: 'army',
  },
  armor: {
    domain: 'land',
    moves: 20,
    range: 1,
    attack: 30,
    defense: 24,
    cost: 22,
    holds: true,
    garrison: 'army',
  },
  artillery: { domain: 'land', moves: 10, range: 3, attack: 27, defense: 12, cost: 20, holds: false },
  police: {
    domain: 'land',
    moves: 12,
    range: 1,
    attack: 14,
    defense: 16,
    cost: 7,
    holds: true,
    garrison: 'police',
  },
  gendarmerie: {
    domain: 'land',
    moves: 12,
    range: 1,
    attack: 18,
    defense: 20,
    cost: 9,
    holds: true,
    garrison: 'gendarmerie',
  },
  rebels: {
    domain: 'land',
    moves: 14,
    range: 1,
    attack: 18,
    defense: 18,
    cost: 8,
    holds: true,
    garrison: 'rebels',
  },
  warship: { domain: 'sea', moves: 28, range: 3, attack: 28, defense: 26, cost: 34, holds: false },
  submarine: {
    domain: 'sea',
    moves: 24,
    range: 1,
    attack: 34,
    defense: 20,
    cost: 36,
    tech: 'naval_yards',
    holds: false,
  },
  drone: {
    domain: 'air',
    moves: 32,
    range: 2,
    attack: 22,
    defense: 10,
    cost: 14,
    tech: 'drones',
    holds: false,
  },
  swarm: {
    domain: 'air',
    moves: 24,
    range: 2,
    attack: 30,
    defense: 8,
    cost: 24,
    tech: 'swarms',
    holds: false,
  },
};

export const FIELD_UNITS = Object.keys(UNIT_PROFILES) as FieldUnitType[];

/** Extra points in the ground each unit was made for. */
export const TERRAIN_EDGE: Partial<Record<FieldUnitType, Partial<Record<string, number>>>> = {
  infantry: { woods: 3, hills: 3 },
  armor: { plain: 4, woods: -6, hills: -6, mountains: -10 },
  gendarmerie: { hills: 4, mountains: 7 },
  rebels: { woods: 6, hills: 5, mountains: 6 },
};
