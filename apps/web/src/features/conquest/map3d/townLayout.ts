import { Object3D } from 'three';
import type { Matrix4 } from 'three';

export const MAX_HOUSES = 34;
const TOWER_HEIGHT = 2.6;
/** Share of a town, right around its towers, that is apartment blocks; the rest are houses and chalets. */
const APARTMENT_SHARE = 0.22;

export type BuildingKind = 'tall' | 'apartments' | 'houses' | 'chalets';

function kindOf(index: number, count: number, towers: number): BuildingKind {
  if (index < towers) return 'tall';
  if (index < towers + Math.ceil(count * APARTMENT_SHARE)) return 'apartments';
  return index % 3 === 0 ? 'houses' : 'chalets';
}

const placer = new Object3D();

function houseLayout(count: number, towers: number) {
  return Array.from({ length: count }, (_, index) => {
    const angle = index * 2.399963;
    const radius = 0.052 * Math.sqrt(index + 1.5);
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
  const layout: Record<BuildingKind, Matrix4[]> = { tall: [], apartments: [], houses: [], chalets: [] };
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
