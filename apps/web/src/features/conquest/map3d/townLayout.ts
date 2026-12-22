import { Object3D } from 'three';
import type { Matrix4 } from 'three';

const MIN_HOUSES = 3;
export const MAX_HOUSES = 34;
const HOUSE_GAP = 0.052;
const TOWER_HEIGHT = 2.6;
/** Share of a town, right around its towers, that is apartment blocks; the rest are modern houses and the region's own homes. */
const APARTMENT_SHARE = 0.22;

export type BuildingKind = 'tall' | 'apartments' | 'houses' | 'regional';

function kindOf(index: number, count: number, towers: number): BuildingKind {
  if (index < towers) return 'tall';
  if (index < towers + Math.ceil(count * APARTMENT_SHARE)) return 'apartments';
  return index % 3 === 0 ? 'houses' : 'regional';
}

/** Buildings in a provincial capital, from the province's weight relative to the heaviest one. */
export const townHouses = (size: number) =>
  Math.round(MIN_HOUSES + Math.sqrt(size) * (MAX_HOUSES - MIN_HOUSES));

/** How far from the centre the nth building stands, and so how far a town of n buildings reaches. */
export const townRadius = (houses: number) => HOUSE_GAP * Math.sqrt(houses + 1.5);

const placer = new Object3D();

function houseLayout(count: number, towers: number) {
  return Array.from({ length: count }, (_, index) => {
    const angle = index * 2.399963;
    const radius = townRadius(index);
    return {
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      scale: 0.8 + ((index * 37) % 5) * 0.08,
      turn: (index * 53) % 90,
      kind: kindOf(index, count, towers),
    };
  });
}

export function placements(count: number, towers: number, tallTowers: boolean) {
  const layout: Record<BuildingKind, Matrix4[]> = { tall: [], apartments: [], houses: [], regional: [] };
  houseLayout(count, towers).forEach(({ x, z, scale, turn, kind }) => {
    const height = kind === 'tall' && tallTowers ? TOWER_HEIGHT : 1;
    placer.position.set(x, 0, z);
    placer.rotation.set(0, (turn * Math.PI) / 180, 0);
    placer.scale.set(scale, scale * height, scale);
    placer.updateMatrix();
    layout[kind].push(placer.matrix.clone());
  });
  return layout;
}
