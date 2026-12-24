import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { SRGBColorSpace, Texture, TextureLoader } from 'three';
import { useDisposable } from '../../../../components/country-map/map3d/resources.js';
import { ATMOSPHERE_RADIUS, createAtmosphereMaterial, createEarthMaterial } from './earthMaterial.js';

const EARTH_URL = `${import.meta.env.BASE_URL}textures/earth.webp`;

/** The planet from space and the air around it. */
export function Earth({ onReady }: { onReady: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  const sharpness = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
  const map = useDisposable(useMemo(() => new Texture(), []));
  const ground = useDisposable(useMemo(() => createEarthMaterial(map), [map]));
  const air = useDisposable(useMemo(() => createAtmosphereMaterial(), []));

  useEffect(() => {
    let isGone = false;
    const show = (loaded?: Texture) => {
      if (isGone) return;
      if (loaded) {
        map.source = loaded.source;
        map.colorSpace = SRGBColorSpace;
        map.anisotropy = Math.min(8, sharpness);
        map.needsUpdate = true;
      }
      onReady();
      invalidate();
    };
    new TextureLoader().load(EARTH_URL, show, undefined, () => show());
    return () => {
      isGone = true;
    };
  }, [map, sharpness, invalidate, onReady]);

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
