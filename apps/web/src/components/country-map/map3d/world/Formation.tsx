import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { InstancedMesh, Material } from 'three';
import { detailFor } from '../modelDetail.js';
import type { MapModels } from '../models.js';
import { placed } from '../placement.js';
import { SHADOW_GEOMETRY, SHADOW_MATERIAL, shadowUnder } from '../shadow.js';
import { standing } from './pieceLooks.js';
import type { PieceLook } from './pieceLooks.js';

/** The figures of a piece in one draw call, all moving with the group around them. */
export function Formation({
  look,
  strength,
  models,
  material,
}: {
  look: PieceLook;
  strength?: number | undefined;
  models: MapModels;
  material: Material;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const shadows = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const { model, scale, altitude = 0 } = look;
  const count = standing(look, strength).length;

  useLayoutEffect(() => {
    standing(look, strength).forEach(({ at: [x, z], turn }, index) => {
      mesh.current!.setMatrixAt(index, placed([x, altitude, z], turn, scale));
      const shade = placed([x, 0, z], turn, scale).multiply(shadowUnder(models.light[model]));
      shadows.current!.setMatrixAt(index, shade);
    });
    for (const instanced of [mesh.current!, shadows.current!]) {
      instanced.instanceMatrix.needsUpdate = true;
      instanced.computeBoundingSphere();
    }
    invalidate();
  }, [look, strength, models, model, scale, altitude, invalidate]);

  useFrame(({ camera }) => {
    if (mesh.current) mesh.current.geometry = detailFor(mesh.current, camera, models, model);
  });

  return (
    <group key={count}>
      <instancedMesh
        ref={mesh}
        args={[models.light[model], material, count]}
        dispose={null}
        castShadow
        receiveShadow
        raycast={() => null}
      />
      <instancedMesh
        ref={shadows}
        args={[SHADOW_GEOMETRY, SHADOW_MATERIAL, count]}
        dispose={null}
        raycast={() => null}
      />
    </group>
  );
}
