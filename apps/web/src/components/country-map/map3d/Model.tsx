import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeElements } from '@react-three/fiber';
import type { Mesh } from 'three';
import { detailFor } from './modelDetail.js';
import type { MapModelName, MapModels } from './models.js';

/** A single copy of a Blender model. */
export function Model({
  name,
  models,
  ...props
}: { name: MapModelName; models: MapModels } & Pick<
  ThreeElements['mesh'],
  'position' | 'rotation' | 'scale' | 'matrix' | 'matrixAutoUpdate'
>) {
  const mesh = useRef<Mesh>(null);
  useFrame(({ camera }) => {
    if (mesh.current) mesh.current.geometry = detailFor(mesh.current, camera, models, name);
  });
  return (
    <mesh
      ref={mesh}
      geometry={models.light[name]}
      material={models.material}
      castShadow
      receiveShadow
      raycast={() => null}
      {...props}
    />
  );
}
