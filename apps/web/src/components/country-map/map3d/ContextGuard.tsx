import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { watchContext } from './contextLoss.js';

/** Inside a canvas: when the device takes the graphics away, fails so the 2D view replaces a grey frame. */
export function ContextGuard() {
  const canvas = useThree(({ gl }) => gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const [isGone, setIsGone] = useState(false);
  useEffect(
    () => watchContext(canvas, { onRestored: () => invalidate(), onGone: () => setIsGone(true) }),
    [canvas, invalidate],
  );
  if (isGone) throw new Error('The device took the WebGL context away');
  return null;
}
