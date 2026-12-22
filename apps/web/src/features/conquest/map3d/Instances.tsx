import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Color, InstancedMesh, Material, Matrix4 } from 'three';
import { detailFor } from './modelDetail.js';
import type { MapModelName, MapModels } from './models.js';

/** One draw call for every copy of a model; nothing at all for an empty list. */
export function Instances({
  name,
  models,
  material = models.material,
  matrices,
  tints,
}: {
  name: MapModelName;
  models: MapModels;
  material?: Material;
  matrices: readonly Matrix4[];
  /** Colours multiplied into the model's own, dealt out in turn. */
  tints?: readonly Color[];
}) {
  const mesh = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const geometry = models.light[name];
  useFrame(({ camera }) => {
    if (mesh.current) mesh.current.geometry = detailFor(mesh.current, camera, models, name);
  });

  useLayoutEffect(() => {
    if (!mesh.current) return;
    matrices.forEach((matrix, index) => {
      mesh.current!.setMatrixAt(index, matrix);
      if (tints) mesh.current!.setColorAt(index, tints[(index * 5) % tints.length]!);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
    invalidate();
  }, [geometry, material, matrices, tints, invalidate]);

  if (matrices.length === 0) return null;
  return (
    <instancedMesh
      key={`${geometry.uuid}-${matrices.length}`}
      ref={mesh}
      args={[geometry, material, matrices.length]}
      dispose={null}
      raycast={() => null}
    />
  );
}
