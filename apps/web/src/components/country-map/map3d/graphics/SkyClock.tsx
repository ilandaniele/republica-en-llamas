import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { SKY } from './sky.js';

/** Water, clouds and leaves drift at a calm 20 fps; nothing else needs continuous frames. */
const DRIFT_FRAME_MS = 50;

/** Keeps the air and the water moving. */
export function SkyClock() {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const timer = setInterval(invalidate, DRIFT_FRAME_MS);
    return () => clearInterval(timer);
  }, [invalidate]);
  useFrame((_, delta) => {
    SKY.uTime.value += Math.min(delta, 0.1);
  });
  return null;
}
