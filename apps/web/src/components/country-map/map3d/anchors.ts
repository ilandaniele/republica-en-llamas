import { Vector3 } from 'three';
import { CAPITAL } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { MAP_PROVINCES } from '../palette.js';
import type { Point } from '../map/rings.js';
import { BADGE_HEIGHT, SELECTED_LIFT } from './geometry.js';
import { drawnHeight, nearestGround } from './ground.js';
import { toWorld } from './world.js';

/** Room a garrison needs around its flag, in map units. */
const CAMP = 10;
const centres = new Map<string, Point>();

/** The middle of a province, moved ashore when the shape is so broken that its middle is the sea. */
function centreOf(id: string): Point {
  let centre = centres.get(id);
  if (!centre) {
    const { cx, cy } = MAP_PROVINCES.get(id)!;
    centre = id === CAPITAL ? [cx, cy] : nearestGround([cx, cy], CAMP, (province) => province === id);
    centres.set(id, centre);
  }
  return centre;
}

/** Ground height under each province's anchor, where its troops, badge and arcs stand. */
export function provinceHeights(game: ConquestState): Record<string, number> {
  return Object.fromEntries(Object.keys(game.provinces).map((id) => [id, drawnHeight(...centreOf(id))]));
}

/** Weight of each province relative to the heaviest one, from 0 to 1. */
export function provinceSizes(game: ConquestState): Record<string, number> {
  const provinces = Object.values(game.provinces);
  const heaviest = Math.max(...provinces.map(({ weight }) => weight));
  return Object.fromEntries(provinces.map(({ id, weight }) => [id, weight / heaviest]));
}

export function anchor3d(id: string, height: number): Vector3 {
  const [x, z] = toWorld(...centreOf(id));
  return new Vector3(x, height, z);
}

/** CABA is too small for its army, so its troops stand offshore on the Rio de la Plata. */
export const CAPITAL_CALLOUT_SVG = { x: 323, y: 327 };
export const CALLOUT_HEIGHT = 0.021;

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
