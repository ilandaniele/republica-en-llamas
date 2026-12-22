import type { BufferGeometry, Material } from 'three';
import type { MapModels } from './models.js';
import { TOWN_HOME } from './regions.js';
import type { Region } from './regions.js';
import type { BuildingKind } from './townLayout.js';

export type Layer = readonly [BufferGeometry, Material];

export const BUILDING_KINDS: readonly BuildingKind[] = ['tall', 'apartments', 'houses', 'regional'];

/** The Blender model each kind of town building is drawn with in a region. */
export function buildingLayers(
  { geometry, material }: MapModels,
  region: Region,
): Record<BuildingKind, Layer[]> {
  return {
    tall: [[geometry.tower, material]],
    apartments: [[geometry.apartment, material]],
    houses: [[geometry.house, material]],
    regional: [[geometry[TOWN_HOME[region]], material]],
  };
}
