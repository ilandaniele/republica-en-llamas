import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Frustum, Matrix4 } from 'three';
import type { InstancedMesh } from 'three';
import { fillLayers, planCrowd, updateSites } from './crowdPlan.js';
import type { CrowdPlan, CrowdSite } from './crowdPlan.js';
import { UNMIRRORED } from './graphics/mirror.js';
import { useMapModels } from './models.js';

const frustum = new Frustum();
const viewProjection = new Matrix4();

/**
 * Many small props in a handful of draw calls: detailed models for the sites near the camera and a few
 * triangles each for the rest, which is also what shows until the models load. Sites that share models belong in
 * the same crowd: each one makes its own draw calls.
 */
export function Crowd({ sites }: { sites: readonly CrowdSite[] }) {
  const models = useMapModels();
  const plan = useMemo(() => planCrowd(sites, models), [sites, models]);
  const filled = useRef<CrowdPlan>(null);
  const meshes = useRef<(InstancedMesh | null)[]>([]);
  const invalidate = useThree((state) => state.invalidate);
  const camera = useThree((state) => state.camera);

  useLayoutEffect(() => {
    meshes.current.length = plan.layers.length;
    camera.layers.enable(UNMIRRORED);
    invalidate();
  }, [plan, camera, invalidate]);

  useFrame(({ camera }) => {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    const hasChanged = updateSites(plan, camera.position, frustum);
    if (!hasChanged && filled.current === plan) return;
    filled.current = plan;
    fillLayers(plan, meshes.current);
  });

  return (
    <group raycast={() => null}>
      {plan.layers.map(({ key, geometry, material, capacity, isSolid, isLow }, index) => (
        <instancedMesh
          key={`${key}-${geometry.uuid}-${capacity}`}
          ref={(mesh) => void (meshes.current[index] = mesh)}
          args={[geometry, material, capacity]}
          dispose={null}
          frustumCulled={false}
          castShadow={isSolid}
          receiveShadow={isSolid}
          layers={isLow ? UNMIRRORED : 0}
          raycast={() => null}
        />
      ))}
    </group>
  );
}
