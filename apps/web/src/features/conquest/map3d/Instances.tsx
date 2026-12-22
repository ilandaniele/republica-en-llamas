import { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type { BufferGeometry, Color, InstancedMesh, Material, Matrix4 } from 'three';

/** One draw call for every copy of a model; nothing at all for an empty list. */
export function Instances({
  geometry,
  material,
  matrices,
  tints,
}: {
  geometry: BufferGeometry;
  material: Material;
  matrices: readonly Matrix4[];
  /** Colours multiplied into the model's own, dealt out in turn. */
  tints?: readonly Color[];
}) {
  const mesh = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);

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
