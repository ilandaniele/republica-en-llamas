import type { ConquestProvince } from '@republica/game-engine';

/** Unrest from which each scene takes to the streets of the capital; every step keeps the ones below it. */
export const UNREST_STEPS = { police: 40, protest: 50, pickets: 60, turmoil: 65 } as const;

export type UnrestScene = keyof typeof UNREST_STEPS;

const SCENES = Object.keys(UNREST_STEPS) as UnrestScene[];
/** Provinces held by rebels, invaders or the resistance burn under patrol whatever their unrest. */
const OCCUPIED_SCENES: readonly UnrestScene[] = ['police', 'turmoil'];

export function unrestScenes({ force, unrest }: Pick<ConquestProvince, 'force' | 'unrest'>): UnrestScene[] {
  const occupied = force !== 'state';
  return SCENES.filter(
    (scene) => unrest >= UNREST_STEPS[scene] || (occupied && OCCUPIED_SCENES.includes(scene)),
  );
}
