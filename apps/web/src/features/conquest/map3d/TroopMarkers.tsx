import { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Object3D } from 'three';
import type { InstancedMesh, Vector3 } from 'three';
import type { ConquestProvince } from '@republica/game-engine';
import { FORCE_BADGE } from '../map/warMarks.js';
import type { MapResources } from './resources.js';

/** Up to six pawns stand for the army; the badge carries the exact count. */
const MAX_PAWNS = 6;
const PAWN_RING = 0.11;
const BADGE_HEIGHT = 0.42;

const placer = new Object3D();

export function TroopMarkers({
  province,
  base,
  resources,
}: {
  province: ConquestProvince;
  base: Vector3;
  resources: MapResources;
}) {
  const pawns = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const count = Math.min(province.troops, MAX_PAWNS);
  const badge = FORCE_BADGE[province.force];

  useLayoutEffect(() => {
    const mesh = pawns.current!;
    for (let index = 0; index < count; index++) {
      const angle = (index / count) * Math.PI * 2 + Math.PI / 4;
      const radius = count === 1 ? 0 : PAWN_RING;
      placer.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      placer.updateMatrix();
      mesh.setMatrixAt(index, placer.matrix);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [count, province.force, invalidate]);

  return (
    <group position={base}>
      <instancedMesh
        ref={pawns}
        args={[resources.pawn, resources.pawnMaterials[province.force], MAX_PAWNS]}
        dispose={null}
      />
      <Html position={[0, BADGE_HEIGHT, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <span
          className="conquest-3d-badge"
          style={{ background: badge.fill, color: badge.text, borderColor: badge.text }}
          data-troops={province.id}
          aria-hidden="true"
        >
          {province.troops}
        </span>
      </Html>
    </group>
  );
}
