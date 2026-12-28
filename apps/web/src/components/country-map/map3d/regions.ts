import { Vector3 } from 'three';
import { CAPITAL } from '@republica/game-engine';
import { MAP_PROVINCES } from '../palette.js';
import { unproject } from '../map/geography.js';
import { parseRings, pointInRing } from '../map/rings.js';
import type { Point } from '../map/rings.js';
import { LAND_ARGENTINA, getTerrain, landAt } from '../map/terrain.js';
import { argentineCitySpots, cityPoint, landmarkSpots } from './campaign.js';
import type { MapModelName } from './models.js';
import { groundAt } from './ground.js';
import { terrainY } from './terrainMesh.js';
import { toWorld } from './world.js';

export type Region = 'pampa' | 'northwest' | 'northeast' | 'patagonia';

const PATAGONIA_LATITUDE = -38.8;
const NORTHWEST = { south: -31, east: -62.5 } as const;
const NORTHEAST_SOUTH = -30;

/** Building tradition of a place (lon, lat): adobe north-west, timber north-east, log-built south, or Pampa. */
export function regionAt([lon, lat]: Point): Region {
  if (lat < PATAGONIA_LATITUDE) return 'patagonia';
  if (lat > NORTHWEST.south && lon < NORTHWEST.east) return 'northwest';
  return lat > NORTHEAST_SOUTH ? 'northeast' : 'pampa';
}

export const regionOfPoint = (point: Point) => regionAt(unproject(...point));
export const provinceRegion = (id: string) => regionOfPoint(cityPoint(id));

/** The blocks of homes that fill a town of each region, next to its modern houses and apartment blocks. */
export const TOWN_HOME = {
  pampa: 'chalet',
  northwest: 'adobe_block',
  northeast: 'timber_block',
  patagonia: 'cabin_block',
} as const satisfies Record<Region, MapModelName>;

/** What stands alone in the open country of each region. */
export const RURAL_HOME = {
  pampa: 'estancia',
  northwest: 'rancho',
  northeast: 'stilt_house',
  patagonia: 'cabin',
} as const satisfies Record<Region, MapModelName>;

const RURAL_SPACING = 20;
/** Share of the country cells left empty, so homesteads never read as a grid. */
const EMPTY_COUNTRY = 0.45;
const TOWN_CLEARANCE = 15;
const LANDMARK_CLEARANCE = 9;
/** Steepest ground, in world height across a homestead, that a house can stand on. */
const MAX_SLOPE = 0.03;
const MAX_HEIGHT = 0.3;
const FOOTPRINT = 1.5;

function hash(a: number, b: number, seed: number): number {
  const value = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

const near = ([ax, ay]: Point, [bx, by]: Point, distance: number) => Math.hypot(ax - bx, ay - by) < distance;

function buildable([x, y]: Point): boolean {
  const slope = Math.max(
    Math.abs(terrainY(x + FOOTPRINT, y) - terrainY(x - FOOTPRINT, y)),
    Math.abs(terrainY(x, y + FOOTPRINT) - terrainY(x, y - FOOTPRINT)),
  );
  return slope < MAX_SLOPE && terrainY(x, y) < MAX_HEIGHT && landAt(getTerrain(), x, y) === LAND_ARGENTINA;
}

export interface RuralSpot {
  point: Point;
  position: Vector3;
  turn: number;
  /** Upward direction of the ground, which the homestead leans with. */
  normal: Vector3;
}

const homesteads = new Map<string, readonly RuralSpot[]>();

/** Scattered homesteads of one province: on a loose lattice, off the towns, the landmarks and the slopes. */
export function ruralSpots(id: string): readonly RuralSpot[] {
  const spots = homesteads.get(id) ?? scatter(id);
  homesteads.set(id, spots);
  return spots;
}

function scatter(id: string): RuralSpot[] {
  if (id === CAPITAL) return [];
  const { d, bbox } = MAP_PROVINCES.get(id)!;
  const rings = parseRings(d);
  const towns = [cityPoint(id), ...argentineCitySpots(id).map(({ point }) => point)];
  const landmarks = landmarkSpots().map(({ point }) => point);
  const [left, top, width, height] = bbox;
  const seed = Number(id);
  const spots: RuralSpot[] = [];
  for (let row = 0; row * RURAL_SPACING < height; row++) {
    for (let column = 0; column * RURAL_SPACING < width; column++) {
      if (hash(row, column, seed) < EMPTY_COUNTRY) continue;
      const point: Point = [
        left + (column + hash(column, row, seed + 1)) * RURAL_SPACING,
        top + (row + hash(row, column, seed + 2)) * RURAL_SPACING,
      ];
      if (!rings.some((ring) => pointInRing(point, ring)) || !buildable(point)) continue;
      if (towns.some((town) => near(point, town, TOWN_CLEARANCE))) continue;
      if (landmarks.some((landmark) => near(point, landmark, LANDMARK_CLEARANCE))) continue;
      const [x, z] = toWorld(...point);
      const { y, normal } = groundAt(x, z);
      spots.push({
        point,
        position: new Vector3(x, y, z),
        normal,
        turn: hash(column, row, seed + 3) - 0.5,
      });
    }
  }
  return spots;
}
