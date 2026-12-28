import { useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { WORLD_FROM } from '../camera.js';

/** Whether the camera is far enough to look at the world rather than at Argentina. */
export function useFarView(): boolean {
  const [isFar, setIsFar] = useState(false);
  useFrame(({ camera, controls }) => {
    if (!controls) return;
    const next = camera.position.distanceTo((controls as unknown as OrbitControls).target) > WORLD_FROM;
    if (next !== isFar) setIsFar(next);
  });
  return isFar;
}
