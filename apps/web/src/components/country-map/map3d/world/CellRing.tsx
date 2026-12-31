import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshBasicMaterial, RingGeometry, Vector3 } from 'three';
import type { Mesh } from 'three';
import { useDisposable } from '../resources.js';
import { useZoomScale } from '../zoomScale.js';
import { cellSpot } from './cells.js';

export const RED = '#ff6247';
/** Outer radius of a ring of size 1. */
export const RING_RADIUS = 0.09;

/** A ring on a cell: where a piece is headed, an enemy within range or the target of a missile. */
export function CellRing({
  cell,
  at = cellSpot(cell),
  color,
  size = 1.9,
  inner = 0.075,
  max,
  isSteady,
}: {
  cell: number;
  /** Its middle, when it is not that of the cell. */
  at?: Vector3;
  color: string;
  size?: number;
  /** Where the band starts; it ends at `RING_RADIUS`. */
  inner?: number;
  /** The most it grows as the camera moves away. */
  max?: number;
  isSteady: boolean;
}) {
  const zoom = useZoomScale(size, max);
  const ring = useRef<Mesh>(null);
  const spot = useMemo(() => at.clone().add(new Vector3(0, 0.014, 0)), [at]);
  const geometry = useDisposable(
    useMemo(() => new RingGeometry(inner, RING_RADIUS, 64).rotateX(-Math.PI / 2), [inner]),
  );
  const ink = useDisposable(
    useMemo(
      () => new MeshBasicMaterial({ color, transparent: true, depthTest: false, toneMapped: false }),
      [color],
    ),
  );
  useFrame(({ clock }) => {
    if (ring.current && !isSteady) ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 5) * 0.08);
  });
  return (
    <group ref={zoom} position={spot}>
      <mesh ref={ring} geometry={geometry} material={ink} raycast={() => null} renderOrder={3} />
    </group>
  );
}
