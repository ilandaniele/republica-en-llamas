import { useEffect, useMemo, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { SRGBColorSpace, Texture, TextureLoader } from 'three';
import { useDisposable } from './resources.js';

const EARTH_URL = `${import.meta.env.BASE_URL}textures/earth.webp`;

/** The Earth from space on a plate carrée grid; `isSettled` once it is there, or will never be. */
export function useEarthPicture(): { map: Texture; isSettled: boolean } {
  const invalidate = useThree((state) => state.invalidate);
  const sharpness = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
  const map = useDisposable(useMemo(() => new Texture(), []));
  const [isSettled, setIsSettled] = useState(false);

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
      setIsSettled(true);
      invalidate();
    };
    new TextureLoader().load(EARTH_URL, show, undefined, () => show());
    return () => {
      isGone = true;
    };
  }, [map, sharpness, invalidate]);

  return { map, isSettled };
}
