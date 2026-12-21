import { useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Color, Object3D } from 'three';
import type { InstancedMesh } from 'three';
import { cityAnchor } from './campaign.js';
import type { MapResources } from './resources.js';

const MIN_HOUSES = 3;
const MAX_HOUSES = 17;
/** Provinces heavier than this grow a tall centre: one tower per step above it. */
const TOWER_FROM = 0.3;
const TOWER_STEP = 0.1;
const TOWER_HEIGHT = 2.6;
const KEEP_HEIGHT = 0.17;
const FLAG_WIDTH = 0.13;
/** Board-game scale: towns read at the default camera distance. */
const TOWN_SCALE = 1.9;
/** Clears the coarser province surface so walls never sink into it. */
const TOWN_LIFT = 0.03;

const placer = new Object3D();

function houseLayout(count: number, towers: number) {
  return Array.from({ length: count }, (_, index) => {
    const angle = index * 2.399963;
    const radius = 0.07 * Math.sqrt(index + 1.5);
    return {
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      scale: 0.8 + ((index * 37) % 5) * 0.08,
      turn: (index * 53) % 90,
      height: index < towers ? TOWER_HEIGHT : 1,
    };
  });
}

/**
 * The provincial capital as a small walled town: houses grow with the province's weight and a keep
 * flies the governing party's banner.
 */
export function Town({
  id,
  size,
  color,
  resources,
}: {
  id: string;
  size: number;
  color: string;
  resources: MapResources;
}) {
  const walls = useRef<InstancedMesh>(null);
  const roofs = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const base = useMemo(() => cityAnchor(id).setY(cityAnchor(id).y + TOWN_LIFT), [id]);
  const count = Math.round(MIN_HOUSES + Math.sqrt(size) * (MAX_HOUSES - MIN_HOUSES));
  const towers = Math.max(0, Math.round((size - TOWER_FROM) / TOWER_STEP));
  const banner = useMemo(() => new Color(color), [color]);

  useLayoutEffect(() => {
    const layout = houseLayout(count, towers);
    layout.forEach(({ x, z, scale, turn, height }, index) => {
      placer.position.set(x, 0, z);
      placer.rotation.set(0, (turn * Math.PI) / 180, 0);
      placer.scale.set(scale, scale * height, scale);
      placer.updateMatrix();
      walls.current!.setMatrixAt(index, placer.matrix);
      roofs.current!.setMatrixAt(index, placer.matrix);
    });
    for (const mesh of [walls.current!, roofs.current!]) {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    invalidate();
  }, [count, towers, invalidate]);

  return (
    <group position={base} scale={TOWN_SCALE}>
      <instancedMesh
        ref={walls}
        args={[resources.house, resources.houseMaterial, MAX_HOUSES]}
        dispose={null}
      />
      <instancedMesh ref={roofs} args={[resources.roof, resources.roofMaterial, MAX_HOUSES]} dispose={null} />
      <mesh geometry={resources.keep} material={resources.houseMaterial} position={[0, 0, 0]} />
      <mesh position={[FLAG_WIDTH / 2, KEEP_HEIGHT + 0.03, 0]}>
        <planeGeometry args={[FLAG_WIDTH, FLAG_WIDTH * 0.62]} />
        <meshBasicMaterial color={banner} side={2} />
      </mesh>
    </group>
  );
}
