import { smoothstep, valueNoise } from '../map/elevation.js';
import { getTerrain, sampleElevation } from '../map/terrain.js';

/** Half of the stretch that measures how broken the ground is, in map units, and the metres it climbs in it. */
const SPAN = 3;
const GENTLE = 90;
const STEEP = 620;
/** Peaks and gullies too narrow for the height data: wavelength in map units and metres. */
const RIDGES = [
  [13, 420],
  [6.4, 230],
  [3.1, 110],
] as const;

/** How broken the ground is at a map point, from 0 on a plain to 1 on the walls of the Andes. */
export function ruggedness(x: number, y: number): number {
  const terrain = getTerrain();
  const across = sampleElevation(terrain, x + SPAN, y) - sampleElevation(terrain, x - SPAN, y);
  const down = sampleElevation(terrain, x, y + SPAN) - sampleElevation(terrain, x, y - SPAN);
  return smoothstep(GENTLE, STEEP, Math.hypot(across, down));
}

/** Metres that sharp crests and gullies add to real mountains and take from them; none on gentle ground. */
export function crags(x: number, y: number): number {
  const broken = ruggedness(x, y);
  if (broken === 0) return 0;
  return RIDGES.reduce((sum, [wave, metres], octave) => {
    const crest = 1 - Math.abs(2 * valueNoise(x / wave + octave * 19, y / wave - octave * 7) - 1);
    return sum + (crest ** 2 - 0.42) * metres * broken;
  }, 0);
}
