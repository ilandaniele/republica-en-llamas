import { useMemo } from 'react';
import {
  CustomBlending,
  DoubleSide,
  MeshStandardMaterial,
  OneMinusSrcAlphaFactor,
  SrcAlphaFactor,
} from 'three';
import { useDisposable } from './resources.js';
import { ribbonGeometry } from './ribbon.js';
import type { Ribbon } from './ribbon.js';
import { ON_LAND } from './drawOrder.js';

/**
 * Roads: strips with real width that lie on the ground, so they grow as the camera comes close. They blend among the
 * opaque things, after the land and before the buildings, which cover them.
 */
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
          blending: CustomBlending,
          blendSrc: SrcAlphaFactor,
          blendDst: OneMinusSrcAlphaFactor,
          depthWrite: false,
          side: DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
      [color, roughness, opacity],
    ),
  );
  return (
    <mesh geometry={geometry} material={material} receiveShadow raycast={() => null} renderOrder={ON_LAND} />
  );
}
