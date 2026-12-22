import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ConeGeometry, IcosahedronGeometry, MeshBasicMaterial, Object3D } from 'three';
import type { InstancedMesh } from 'three';
import { Instances } from './Instances.js';
import { placed } from './placement.js';
import { useDisposable } from './resources.js';

type Triple = readonly [number, number, number];

const RISE_SPEED = 0.18;
const BASE = 0.1;
const placer = new Object3D();

/** Flames at each spot under one column of drifting smoke, `rise` world units tall. */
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
  const column = useRef<InstancedMesh>(null);
  const drift = useRef(0);
  const puff = useDisposable(useMemo(() => new IcosahedronGeometry(0.08, 1), []));
  const flame = useDisposable(useMemo(() => new ConeGeometry(0.08, 0.2, 6).translate(0, 0.1, 0), []));
  const smoke = useDisposable(
    useMemo(
      () => new MeshBasicMaterial({ color: '#2b2826', transparent: true, opacity: 0.7, depthWrite: false }),
      [],
    ),
  );
  const fire = useDisposable(useMemo(() => new MeshBasicMaterial({ color: '#ff7a1a' }), []));
  const blazes = useMemo(() => flames.map((at) => placed(at, 0, flameSize)), [flames, flameSize]);

  const blow = () => {
    const mesh = column.current!;
    for (let index = 0; index < puffs; index++) {
      const y = BASE * rise + (((index / puffs) * rise + drift.current) % rise);
      placer.position.set(Math.sin(index * 1.7) * 0.03, y, Math.cos(index * 1.3) * 0.03);
      placer.scale.setScalar(rise * (0.7 + (y / rise) * 1.6));
      placer.updateMatrix();
      mesh.setMatrixAt(index, placer.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    blow();
    column.current!.computeBoundingSphere();
  });

  useFrame((_, delta) => {
    if (reducedMotion) return;
    drift.current = (drift.current + delta * RISE_SPEED) % rise;
    blow();
  });

  return (
    <>
      <Instances geometry={flame} material={fire} matrices={blazes} />
      <instancedMesh ref={column} args={[puff, smoke, puffs]} raycast={() => null} />
    </>
  );
}
