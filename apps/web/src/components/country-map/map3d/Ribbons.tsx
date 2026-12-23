import { useMemo } from 'react';
import { DoubleSide, MeshStandardMaterial } from 'three';
import { useDisposable } from './resources.js';
import { ribbonGeometry } from './ribbon.js';
import type { Ribbon } from './ribbon.js';

/** Rivers or roads: strips with real width that lie on the ground, so they grow as the camera comes close. */
export function Ribbons({
  ribbons,
  color,
  roughness,
  lift,
  meander,
  opacity = 1,
}: {
  ribbons: readonly Ribbon[];
  color: string;
  roughness: number;
  lift: number;
  meander?: number;
  opacity?: number;
}) {
  const geometry = useDisposable(
    useMemo(() => ribbonGeometry(ribbons, lift, meander), [ribbons, lift, meander]),
  );
  const material = useDisposable(
    useMemo(
      () =>
        new MeshStandardMaterial({
          color,
          roughness,
          opacity,
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          side: DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
      [color, roughness, opacity],
    ),
  );
  return <mesh geometry={geometry} material={material} receiveShadow raycast={() => null} />;
}
