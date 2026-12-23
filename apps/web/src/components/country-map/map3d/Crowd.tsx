import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Frustum, Matrix4 } from 'three';
import type { Group, InstancedMesh } from 'three';
import { fillLayers, planCrowd, updateSites } from './crowdPlan.js';
import type { CrowdSite } from './crowdPlan.js';
import { useMapModels } from './models.js';

const frustum = new Frustum();
const viewProjection = new Matrix4();

/**
 * Many small props in a handful of draw calls: detailed models for the sites near the camera and a few
 * triangles each for the rest, which is also what shows until the models load.
 */
export function Crowd({ sites, nearDistance }: { sites: readonly CrowdSite[]; nearDistance: number }) {
  const models = useMapModels();
  const plan = useMemo(() => planCrowd(sites, models), [sites, models]);
  const group = useRef<Group>(null);
  const meshes = useRef<(InstancedMesh | null)[]>([]);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    meshes.current.length = plan.layers.length;
    invalidate();
  }, [plan, invalidate]);

  useFrame(({ camera }) => {
    const lift = group.current!.parent?.position.y ?? 0;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    if (updateSites(plan, camera.position, frustum, lift, nearDistance)) fillLayers(plan, meshes.current);
  });

  return (
    <group ref={group} raycast={() => null}>
      {plan.layers.map(({ key, geometry, material, capacity, isSolid }, index) => (
        <instancedMesh
          key={`${key}-${geometry.uuid}-${capacity}`}
          ref={(mesh) => void (meshes.current[index] = mesh)}
          args={[geometry, material, capacity]}
          dispose={null}
          castShadow={isSolid}
          receiveShadow={isSolid}
          raycast={() => null}
        />
      ))}
    </group>
  );
}
