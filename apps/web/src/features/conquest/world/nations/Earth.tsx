import { useEffect, useMemo } from 'react';
import { useDisposable } from '../../../../components/country-map/map3d/resources.js';
import { useEarthPicture } from '../../../../components/country-map/map3d/useEarthPicture.js';
import { ATMOSPHERE_RADIUS, createAtmosphereMaterial, createEarthMaterial } from './earthMaterial.js';

/** The planet from space and the air around it. */
export function Earth({ onReady }: { onReady: () => void }) {
  const { map, isSettled } = useEarthPicture();
  const ground = useDisposable(useMemo(() => createEarthMaterial(map), [map]));
  const air = useDisposable(useMemo(() => createAtmosphereMaterial(), []));

  useEffect(() => {
    if (isSettled) onReady();
  }, [isSettled, onReady]);

  return (
    <>
      <mesh material={ground}>
        <sphereGeometry args={[1, 96, 64]} />
      </mesh>
      <mesh material={air}>
        <sphereGeometry args={[ATMOSPHERE_RADIUS, 64, 48]} />
      </mesh>
    </>
  );
}
