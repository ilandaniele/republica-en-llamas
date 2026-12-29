import type { BufferGeometry, Vector3 } from 'three';
import { MAP_PROVINCES } from '../palette.js';
import { NEIGHBOURS } from '../map/geography.js';
import { parseRings } from '../map/rings.js';
import { LAND_ARGENTINA, getTerrain, landAt } from '../map/terrain.js';
import { finish } from './steps.js';
import type { Steps } from './steps.js';
import { PROVINCE_SPACING, drape, terrainGeometry, terrainGeometrySteps } from './terrainMesh.js';

export { parseRings } from '../map/rings.js';
export { WORLD_SCALE, toWorld } from './world.js';

export const BADGE_HEIGHT = 0.42;
/** A click that moved further than this was a drag of the map. */
export const CLICK_SLOP_PX = 6;

/** Province cliffs reach below the sea so coasts never show a gap. */
const PROVINCE_BOTTOM = -0.08;
const OUTLINE_OFFSET = 0.014;

const NEIGHBOUR_SPACING = 8;
/** Neighbours sit a hair below the provinces where their traced edges overlap Argentina. */
const NEIGHBOUR_LIFT = -0.004;
const NEIGHBOUR_BOTTOM = -0.03;

const provinces = new Map<string, BufferGeometry>();
let neighbours: BufferGeometry | null = null;

/** Takes the land already built instead of working it out. */
export function adoptLand(built: ReadonlyMap<string, BufferGeometry>, abroad: BufferGeometry) {
  built.forEach((geometry, id) => provinces.set(id, geometry));
  neighbours = abroad;
}

/** The province's patch of terrain (group 0, party colour) with its cliffs (group 1). */
export function provinceGeometry(id: string): BufferGeometry {
  let geometry = provinces.get(id);
  if (!geometry) {
    geometry = terrainGeometry(parseRings(MAP_PROVINCES.get(id)!.d), {
      spacing: PROVINCE_SPACING,
      bottom: PROVINCE_BOTTOM,
    });
    provinces.set(id, geometry);
  }
  return geometry;
}

/** The rest of South America, with the same two groups as a province. */
export function* neighbourGeometrySteps(): Steps<BufferGeometry> {
  neighbours ??= yield* terrainGeometrySteps([...NEIGHBOURS], {
    spacing: NEIGHBOUR_SPACING,
    lift: NEIGHBOUR_LIFT,
    bottom: NEIGHBOUR_BOTTOM,
    hidden: ([x, y]) => landAt(getTerrain(), x, y) === LAND_ARGENTINA,
  });
  return neighbours;
}

export const neighbourGeometry = (): BufferGeometry => finish(neighbourGeometrySteps());

/** Outline points draped over the terrain, for the player's provinces and the selection. */
export function provinceOutlines(id: string): Vector3[][] {
  return parseRings(MAP_PROVINCES.get(id)!.d).map((ring) => drape([...ring, ring[0]!], OUTLINE_OFFSET));
}
