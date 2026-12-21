import { useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Color, Object3D } from 'three';
import type { BufferGeometry, InstancedMesh, Material, Matrix4 } from 'three';
import { cityAnchor } from './campaign.js';
import { useMapModels } from './models.js';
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

type Layer = readonly [BufferGeometry, Material];

/** One instanced mesh per layer, each drawn at every placement. */
function Buildings({ layers, placements }: { layers: readonly Layer[]; placements: readonly Matrix4[] }) {
  const meshes = useRef<(InstancedMesh | null)[]>([]);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    for (const mesh of meshes.current) {
      if (!mesh) continue;
      placements.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
      mesh.count = placements.length;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    invalidate();
  }, [layers, placements, invalidate]);

  return layers.map(([geometry, material], index) => (
    <instancedMesh
      key={geometry.uuid}
      ref={(mesh) => void (meshes.current[index] = mesh)}
      args={[geometry, material, MAX_HOUSES]}
      dispose={null}
    />
  ));
}

function placements(count: number, towers: number, tallTowers: boolean) {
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

/**
 * The provincial capital as a small town: houses grow with the province's weight, heavy provinces
 * rise a centre of towers, and a keep flies the governing party's banner. Uses the Blender models
 * once loaded and simple shapes until then.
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
  const models = useMapModels();
  const base = useMemo(() => cityAnchor(id).setY(cityAnchor(id).y + TOWN_LIFT), [id]);
  const count = Math.round(MIN_HOUSES + Math.sqrt(size) * (MAX_HOUSES - MIN_HOUSES));
  const towers = Math.max(0, Math.round((size - TOWER_FROM) / TOWER_STEP));
  const banner = useMemo(() => new Color(color), [color]);
  const layout = useMemo(() => placements(count, towers, !models), [count, towers, models]);
  const layers = useMemo(() => {
    const shapes: Layer[] = [
      [resources.house, resources.houseMaterial],
      [resources.roof, resources.roofMaterial],
    ];
    if (!models)
      return { house: shapes, tower: shapes, keep: [resources.keep, resources.houseMaterial] as Layer };
    const { geometry, material } = models;
    return {
      house: [[geometry.house, material]] as Layer[],
      tower: [[geometry.tower, material]] as Layer[],
      keep: [geometry.keep, material] as Layer,
    };
  }, [models, resources]);

  return (
    <group position={base} scale={TOWN_SCALE}>
      <Buildings layers={layers.house} placements={layout.houses} />
      <Buildings layers={layers.tower} placements={layout.tall} />
      <mesh geometry={layers.keep[0]} material={layers.keep[1]} />
      <mesh position={[FLAG_WIDTH / 2, KEEP_HEIGHT + 0.03, 0]}>
        <planeGeometry args={[FLAG_WIDTH, FLAG_WIDTH * 0.62]} />
        <meshBasicMaterial color={banner} side={2} />
      </mesh>
    </group>
  );
}
