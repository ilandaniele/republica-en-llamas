import { useLayoutEffect } from 'react';
import { SKY } from './graphics/sky.js';
import { HAZE } from './Sea.js';
import { Sun } from './Sun.js';

/** From a clear day to the worst of a nuclear winter, when the sun hardly gets through the soot. */
const LIGHTS = [
  { haze: HAZE, sky: '#cfe0f8', ambient: 0.9, sun: 3.1, sunColor: '#ffe8cc', fill: 0.75 },
  { haze: '#8b979c', sky: '#d9dde2', ambient: 1, sun: 2, sunColor: '#ffe2c4', fill: 0.75 },
  { haze: '#77787a', sky: '#c3c5ca', ambient: 0.95, sun: 1.4, sunColor: '#f2dcc8', fill: 0.55 },
  { haze: '#565557', sky: '#a5a4a8', ambient: 0.9, sun: 0.85, sunColor: '#e2d2c6', fill: 0.4 },
] as const;

export type WinterStage = 0 | 1 | 2 | 3;

/** The sky, the haze and every light of the map. */
export function Daylight({ winter, shadows }: { winter: WinterStage; shadows: boolean }) {
  const { haze, sky, ambient, sun, sunColor, fill } = LIGHTS[winter];
  useLayoutEffect(() => {
    SKY.uHaze.value.set(haze);
  }, [haze]);
  return (
    <>
      <color attach="background" args={[haze]} />
      <fog attach="fog" args={[haze, 34 - winter * 5, 90 - winter * 12]} />
      <hemisphereLight args={[sky, '#4a4434', ambient]} />
      <Sun shadows={shadows} intensity={sun} color={sunColor} />
      {/* The sun stands in the north, so the walls the player looks at need the light of the open sky. */}
      <directionalLight position={[5, 4, 10]} intensity={fill} color="#cfe0f5" />
    </>
  );
}
