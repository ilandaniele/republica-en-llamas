import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { InstancedMesh, Material } from 'three';
import { groundAt } from './ground.js';
import type { GroundAt } from './ground.js';
import { detailFor } from './modelDetail.js';
import type { MapModelName, MapModels } from './models.js';
import { standOn } from './placement.js';
import type { Standing } from './placement.js';
import { SHADOW_GEOMETRY, SHADOW_MATERIAL, shadowUnder } from './shadow.js';

/** Relative change of the group's scale worth finding the ground again. */
const SCALE_STEP = 0.005;
/** Camera distance beyond which a figure's shadow is less than a pixel. */
const SHADOW_SEEN = 9;
const worldScale = new Vector3();

/**
 * Copies of a model in one draw call, each with its feet on the drawn ground and leaning with it. The group
 * around them grows and shrinks with the zoom, which moves them over the terrain, so they follow it.
 */
export function Instances({
  name,
  models,
  material = models.material,
  origin,
  copies,
  ground = groundAt,
}: {
  name: MapModelName;
  models: MapModels;
  material?: Material;
  /** World position of the group, on the ground of a province that is not raised. */
  origin: Vector3;
  copies: readonly Standing[];
  ground?: GroundAt;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const shadows = useRef<InstancedMesh>(null);
  const drawnScale = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const geometry = models.light[name];

  useLayoutEffect(() => {
    drawnScale.current = 0;
    invalidate();
  }, [geometry, origin, copies, ground, invalidate]);

  useFrame(({ camera }) => {
    if (!mesh.current || !shadows.current) return;
    mesh.current.geometry = detailFor(mesh.current, camera, models, name);
    shadows.current.visible = camera.position.distanceTo(origin) < SHADOW_SEEN;
    const groupScale = mesh.current.getWorldScale(worldScale).x;
    if (Math.abs(groupScale - drawnScale.current) < SCALE_STEP * groupScale) return;
    drawnScale.current = groupScale;
    for (const [index, copy] of copies.entries()) {
      const standing = standOn(ground, origin, groupScale, copy);
      mesh.current.setMatrixAt(index, standing);
      shadows.current.setMatrixAt(index, standing.multiply(shadowUnder(geometry)));
    }
    for (const instanced of [mesh.current, shadows.current]) {
      instanced.instanceMatrix.needsUpdate = true;
      instanced.computeBoundingSphere();
    }
  });

  if (copies.length === 0) return null;
  return (
    <group key={`${geometry.uuid}-${copies.length}`}>
      <instancedMesh
        ref={mesh}
        args={[geometry, material, copies.length]}
        dispose={null}
        castShadow
        receiveShadow
        raycast={() => null}
      />
      <instancedMesh
        ref={shadows}
        args={[SHADOW_GEOMETRY, SHADOW_MATERIAL, copies.length]}
        dispose={null}
        raycast={() => null}
      />
    </group>
  );
}
