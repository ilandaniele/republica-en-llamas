import { useThree } from '@react-three/fiber';
import { MAX_PIXEL_RATIO } from './quality.js';
import { useSharpness } from './useSharpness.js';

/** The plain picture of the light quality, coarser while the map moves if the machine needs it. */
export function LightScreen() {
  const setDpr = useThree((state) => state.setDpr);
  useSharpness(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO.light), setDpr);
  return null;
}
