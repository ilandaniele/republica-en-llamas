import { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Object3D } from 'three';
import type { InstancedMesh, Vector3 } from 'three';
import type { ConquestProvince } from '@republica/game-engine';
import { FORCE_BADGE } from '../map/warMarks.js';
import { BADGE_HEIGHT } from './geometry.js';
import { useMapModels } from './models.js';
import type { MapResources } from './resources.js';
import { ZoomGroup } from './ZoomGroup.js';

/** Up to six pawns stand for the army; the badge carries the exact count. */
const MAX_PAWNS = 6;
const PAWN_RING = 0.11;
const POLE_HEIGHT = 0.3;
const FLAG = [0.12, 0.075] as const;
/** Armies shrink with the cities: compact up close, readable from afar. */
const TROOP_SCALE = 0.75;

const placer = new Object3D();

export function TroopMarkers({
  province,
  base,
  resources,
  showCount,
  reducedMotion,
}: {
  province: ConquestProvince;
  base: Vector3;
  resources: MapResources;
  showCount: boolean;
  reducedMotion: boolean;
}) {
  const models = useMapModels();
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
  }, [count, province.force, resources, models, invalidate]);

  return (
    <group position={base}>
      <ZoomGroup base={TROOP_SCALE}>
        <instancedMesh
          key={models ? 'infantry' : 'pawn'}
          ref={pawns}
          args={[
            models?.geometry.infantry ?? resources.pawn,
            models?.forceMaterials[province.force] ?? resources.pawnMaterials[province.force],
            MAX_PAWNS,
          ]}
          dispose={null}
        />
        <mesh position={[0, POLE_HEIGHT / 2, 0]} material={resources.pawnMaterials[province.force]}>
          <cylinderGeometry args={[0.006, 0.006, POLE_HEIGHT, 5]} />
        </mesh>
        <mesh position={[FLAG[0] / 2, POLE_HEIGHT - FLAG[1] / 2, 0]}>
          <planeGeometry args={FLAG} />
          <meshBasicMaterial color={badge.fill} side={2} />
        </mesh>
      </ZoomGroup>
      <Html position={[0, BADGE_HEIGHT, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <span
          className="conquest-3d-badge"
          style={{
            background: badge.fill,
            color: badge.text,
            borderColor: badge.text,
            opacity: showCount ? 1 : 0,
            transition: reducedMotion ? 'none' : 'opacity 160ms cubic-bezier(0.23, 1, 0.32, 1)',
          }}
          data-visible={showCount}
          data-troops={province.id}
          aria-hidden="true"
        >
          {province.troops}
        </span>
      </Html>
    </group>
  );
}
