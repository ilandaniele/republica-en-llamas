import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshBasicMaterial, RingGeometry, Vector3 } from 'three';
import type { Mesh } from 'three';
import { useDisposable } from '../resources.js';
import { useZoomScale } from '../zoomScale.js';
import { cellSpot } from './cells.js';

export const RED = '#ff6247';

/** A ring on a cell: where a piece is headed, an enemy within range or the target of a missile. */
export function CellRing({
  cell,
  color,
  size = 1.9,
  isSteady,
}: {
  cell: number;
  color: string;
  size?: number;
  isSteady: boolean;
}) {
  const zoom = useZoomScale(size);
  const ring = useRef<Mesh>(null);
  const spot = useMemo(
    () =>
      cellSpot(cell)
        .clone()
        .add(new Vector3(0, 0.014, 0)),
    [cell],
  );
  const geometry = useDisposable(useMemo(() => new RingGeometry(0.075, 0.09, 48).rotateX(-Math.PI / 2), []));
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
