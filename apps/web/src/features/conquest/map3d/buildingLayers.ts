import type { BufferGeometry, Material } from 'three';
import type { MapModels } from './models.js';
import type { BuildingKind } from './townLayout.js';

export type Layer = readonly [BufferGeometry, Material];

export const BUILDING_KINDS: readonly BuildingKind[] = ['tall', 'apartments', 'houses', 'chalets'];

const MODEL_OF = { tall: 'tower', apartments: 'apartment', houses: 'house', chalets: 'chalet' } as const;

/** The Blender model each kind of town building is drawn with. */
export function buildingLayers({ geometry, material }: MapModels): Record<BuildingKind, Layer[]> {
  const layer = (kind: BuildingKind): Layer[] => [[geometry[MODEL_OF[kind]], material]];
  return {
    tall: layer('tall'),
    apartments: layer('apartments'),
    houses: layer('houses'),
    chalets: layer('chalets'),
  };
}
