import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { compileForEffects } from './compile.js';

interface FirstFrameProps {
  throughEffects?: boolean;
  onReady: () => void;
}

/** Holds the first drawing until the graphics card has every shader: compiling them on the way freezes the page. */
export function FirstFrame({ throughEffects = false, onReady }: FirstFrameProps) {
  const get = useThree((state) => state.get);
  useEffect(() => {
    const { gl, scene, camera, setFrameloop } = get();
    let isLive = true;
    const compiled = throughEffects ? compileForEffects(gl, scene, camera) : gl.compileAsync(scene, camera);
    void compiled.finally(() => {
      if (!isLive) return;
      setFrameloop('demand');
      get().invalidate();
      onReady();
    });
    return () => {
      isLive = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
