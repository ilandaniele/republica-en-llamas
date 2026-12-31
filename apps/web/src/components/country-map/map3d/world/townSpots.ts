import type { Matrix4 } from 'three';
import { Vector3 } from 'three';
import { CAPITAL_CITIES } from '../../map/capitals.js';
import type { MapTown } from '../../world/mapWorld.js';
import { argentineCitySpots } from '../campaign.js';
import { provinceRegion } from '../regions.js';
import { BLOCK } from '../townLayout.js';
import { cityTown, provinceTown, townBase } from '../townPlan.js';
import { BUILDING_FACTOR } from '../zoomScale.js';

export interface TownSpot {
  middle: Vector3;
  /** The middle of every block. */
  blocks: readonly Vector3[];
  /** From the middle to the last houses. */
  reach: number;
}

const HALF_BLOCK = (BLOCK * BUILDING_FACTOR) / 2;
const spots = new Map<number, TownSpot | null>();

function layTown(middle: Vector3, streets: readonly Matrix4[]): TownSpot {
  const blocks = streets.map((street) =>
    new Vector3().setFromMatrixPosition(street).multiplyScalar(BUILDING_FACTOR).add(middle),
  );
  return { middle, blocks, reach: Math.max(...blocks.map((block) => block.distanceTo(middle))) + HALF_BLOCK };
}

function findTown({ id, name }: MapTown, sizes: Readonly<Record<string, number>>): TownSpot | null {
  if (id in CAPITAL_CITIES)
    return layTown(townBase(id), provinceTown(id, sizes[id]!, provinceRegion(id)).streets);
  const city = argentineCitySpots().find((spot) => spot.name === name);
  return city ? layTown(city.position, cityTown(city).streets) : null;
}

/** Where a town is drawn and how far its houses reach. */
export function townSpot(town: MapTown, sizes: Readonly<Record<string, number>>): TownSpot | null {
  const known = spots.get(town.cell);
  if (known !== undefined) return known;
  const spot = findTown(town, sizes);
  spots.set(town.cell, spot);
  return spot;
}

/** World units from a point on the ground to the closest block of a town: 0 inside it. */
export const gapToTown = ({ blocks }: TownSpot, { x, z }: Vector3): number =>
  Math.min(
    ...blocks.map((block) =>
      Math.hypot(
        Math.max(0, Math.abs(block.x - x) - HALF_BLOCK),
        Math.max(0, Math.abs(block.z - z) - HALF_BLOCK),
      ),
    ),
  );
