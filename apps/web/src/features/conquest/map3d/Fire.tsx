import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, Sphere, Vector3 } from 'three';
import { FIRE_MATERIAL, QUAD_KIND } from './fireMaterial.js';
import { useDisposable } from './resources.js';

type Triple = readonly [number, number, number];

const FLAME_SIZE = 0.24;
const GLOW_SIZE = 0.5;
/** Width of a puff halfway up, relative to the height of its column. */
const PUFF_SIZE = 0.3;
const GOLDEN = 0.618034;

const middle = (spots: readonly Triple[]): Triple => {
  const mean = (axis: 0 | 1 | 2) => spots.reduce((sum, spot) => sum + spot[axis], 0) / spots.length;
  return [mean(0), mean(1), mean(2)];
};

/** Every quad of a fire, in drawing order: the glow on the ground, the flames, then the smoke over them. */
function fireGeometry(flames: readonly Triple[], flameSize: number, puffs: number, rise: number) {
  const source = middle(flames);
  const quads = [
    { at: source, kind: QUAD_KIND.glow, size: GLOW_SIZE * flameSize },
    ...flames.map((at) => ({ at, kind: QUAD_KIND.flame, size: FLAME_SIZE * flameSize })),
    ...Array.from({ length: puffs }, () => ({ at: source, kind: QUAD_KIND.smoke, size: PUFF_SIZE * rise })),
  ];
  const plane = new PlaneGeometry(1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute('position', plane.attributes.position!);
  geometry.setAttribute('uv', plane.attributes.uv!);
  const base = new Float32Array(quads.flatMap(({ at }) => at));
  const quad = new Float32Array(
    quads.flatMap(({ kind, size }, index) => [kind, (index * GOLDEN) % 1, size, rise]),
  );
  geometry.setAttribute('aBase', new InstancedBufferAttribute(base, 3));
  geometry.setAttribute('aQuad', new InstancedBufferAttribute(quad, 4));
  geometry.instanceCount = quads.length;
  geometry.boundingSphere = new Sphere(new Vector3(0, rise / 2, 0), rise * 1.4);
  return geometry;
}

/** Flames at each spot under one column of drifting smoke, `rise` world units tall, in a single draw. */
export function Fire({
  flames,
  flameSize = 1,
  puffs,
  rise,
  reducedMotion,
}: {
  flames: readonly Triple[];
  flameSize?: number;
  puffs: number;
  rise: number;
  reducedMotion: boolean;
}) {
  const geometry = useDisposable(
    useMemo(() => fireGeometry(flames, flameSize, puffs, rise), [flames, flameSize, puffs, rise]),
  );

  useFrame(({ clock }) => {
    if (!reducedMotion) FIRE_MATERIAL.uniforms.uTime!.value = clock.elapsedTime;
  });

  return <mesh geometry={geometry} material={FIRE_MATERIAL} raycast={() => null} renderOrder={1} />;
}
