import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SlowFrames } from './quality.js';

/** Watches how the map keeps up while the player moves it, the only time it draws as fast as it can. */
export function QualityGuard({ onSlow }: { onSlow: () => void }) {
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const isMoving = useRef(false);
  const frames = useRef(new SlowFrames());
  useEffect(() => {
    if (!controls) return;
    const start = () => {
      isMoving.current = true;
      frames.current.rest();
    };
    const end = () => {
      isMoving.current = false;
    };
    controls.addEventListener('start', start);
    controls.addEventListener('end', end);
    return () => {
      controls.removeEventListener('start', start);
      controls.removeEventListener('end', end);
    };
  }, [controls]);
  useFrame((_, delta) => {
    if (isMoving.current && frames.current.add(delta)) onSlow();
  });
  return null;
}
