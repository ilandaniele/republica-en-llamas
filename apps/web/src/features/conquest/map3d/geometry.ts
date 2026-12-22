import { Vector3 } from 'three';
import type { BufferGeometry } from 'three';
import { CAPITAL } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { MAP_PROVINCES } from '../palette.js';
import { parseRings } from '../map/rings.js';
import { drape, terrainGeometry, terrainY } from './terrainMesh.js';
import { toWorld } from './world.js';

export { parseRings } from '../map/rings.js';
export { WORLD_SCALE, toWorld } from './world.js';

export const SELECTED_LIFT = 0.22;
export const BADGE_HEIGHT = 0.42;
/** A click that moved further than this was a drag of the map. */
export const CLICK_SLOP_PX = 6;

/** Lattice spacing (map units) of the province surfaces: fine enough for the Andes, cheap on phones. */
const PROVINCE_SPACING = 5;
/** Province cliffs reach below the sea so lifted provinces and coasts never show a gap. */
const PROVINCE_BOTTOM = -0.08;
const OUTLINE_OFFSET = 0.014;

/** The province's patch of terrain (group 0, party colour) with its cliffs (group 1). */
export function provinceGeometry(id: string): BufferGeometry {
  return terrainGeometry(parseRings(MAP_PROVINCES.get(id)!.d), {
    spacing: PROVINCE_SPACING,
    bottom: PROVINCE_BOTTOM,
  });
}

/** Outline points draped over the terrain, for the player's provinces and the selection. */
export function provinceOutlines(id: string): Vector3[][] {
  return parseRings(MAP_PROVINCES.get(id)!.d).map((ring) => drape([...ring, ring[0]!], OUTLINE_OFFSET));
}

/** Ground height under each province's anchor, where its troops, badge and arcs stand. */
export function provinceHeights(game: ConquestState): Record<string, number> {
  return Object.fromEntries(
    Object.keys(game.provinces).map((id) => {
      const { cx, cy } = MAP_PROVINCES.get(id)!;
      return [id, terrainY(cx, cy)];
    }),
  );
}

export function anchor3d(id: string, height: number): Vector3 {
  const { cx, cy } = MAP_PROVINCES.get(id)!;
  const [x, z] = toWorld(cx, cy);
  return new Vector3(x, height, z);
}

/** CABA is too small for its army, so its troops stand offshore on the Rio de la Plata. */
export const CAPITAL_CALLOUT_SVG = { x: 326, y: 317 };
export const CALLOUT_HEIGHT = 0.04;

export function troopAnchor(id: string, height: number): Vector3 {
  if (id !== CAPITAL) return anchor3d(id, height);
  const [x, z] = toWorld(CAPITAL_CALLOUT_SVG.x, CAPITAL_CALLOUT_SVG.y);
  return new Vector3(x, CALLOUT_HEIGHT, z);
}

/** Where the count of a province's troops floats. */
export function badgeAnchor(id: string, height: number, selected: boolean): Vector3 {
  const point = troopAnchor(id, height);
  point.y += BADGE_HEIGHT + (selected ? SELECTED_LIFT : 0);
  return point;
}
