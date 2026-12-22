import type { ReactNode } from 'react';
import type { Euler, Vector3 } from 'three';
import { useZoomScale } from './zoomScale.js';

type Triple = readonly [number, number, number];

const ORIGIN: Triple = [0, 0, 0];

/** A group placed on the map whose size follows the camera distance (see `zoomFactor`). */
export function ZoomGroup({
  base,
  max,
  position = ORIGIN,
  rotation = ORIGIN,
  children,
}: {
  base: number;
  /** Largest factor, for what should stay small on the wide views. */
  max?: number;
  position?: Vector3 | Triple;
  rotation?: Euler | Triple;
  children: ReactNode;
}) {
  const zoom = useZoomScale(base, max);
  return (
    <group ref={zoom} position={position} rotation={rotation} scale={base}>
      {children}
    </group>
  );
}
