import { useState } from 'react';
import type { ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { LabelRegistry, LabelSpace } from './labelSpace.js';

const point = new Vector3();

/** Decides on every frame which of the names inside it fit on screen, the most important first. */
export function PlaceLabels({ children }: { children: ReactNode }) {
  const [registry] = useState(() => new LabelRegistry());

  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    registry.update(
      (anchor) => {
        const distance = camera.position.distanceTo(anchor.getWorldPosition(point));
        point.project(camera);
        return {
          x: ((point.x + 1) / 2) * size.width,
          y: ((1 - point.y) / 2) * size.height,
          depth: point.z,
          distance,
        };
      },
      size,
      performance.now(),
    );
  });

  return <LabelSpace.Provider value={registry}>{children}</LabelSpace.Provider>;
}
