import { Color } from 'three';

/** Times brighter than sunlit ground, so the camera sees it glow. */
const BLAZE = 2.6;

/** The colour of something that gives off its own light: blasts, muzzle fire. */
export const ablaze = (color: string): Color => new Color(color).multiplyScalar(BLAZE);
