import { Object3D } from 'three';
import type { Matrix4 } from 'three';

export const MAX_HOUSES = 34;
const TOWER_HEIGHT = 2.6;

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
      height: index < towers ? TOWER_HEIGHT : 1,
    };
  });
}

export function placements(count: number, towers: number, tallTowers: boolean) {
  const houses: Matrix4[] = [];
  const tall: Matrix4[] = [];
  houseLayout(count, towers).forEach(({ x, z, scale, turn, height }) => {
    placer.position.set(x, 0, z);
    placer.rotation.set(0, (turn * Math.PI) / 180, 0);
    placer.scale.set(scale, scale * (tallTowers ? height : 1), scale);
    placer.updateMatrix();
    (height > 1 ? tall : houses).push(placer.matrix.clone());
  });
  return { houses, tall };
}
