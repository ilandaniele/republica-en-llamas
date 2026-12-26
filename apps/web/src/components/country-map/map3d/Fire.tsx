import { useMemo } from 'react';
import { FIRE_MATERIAL, QUAD_KIND } from './fireMaterial.js';
import { plumeGeometry } from './plume.js';
import type { Triple } from './plume.js';
import { useDisposable } from './resources.js';

const FLAME_SIZE = 0.24;
const GLOW_SIZE = 0.5;
/** Width of a puff halfway up, relative to the height of its column. */
const PUFF_SIZE = 0.3;

const middle = (spots: readonly Triple[]): Triple => {
  const mean = (axis: 0 | 1 | 2) => spots.reduce((sum, spot) => sum + spot[axis], 0) / spots.length;
  return [mean(0), mean(1), mean(2)];
};

/** Every quad of a fire: the glow on the ground, the flames, then the smoke over them. */
function fireGeometry(flames: readonly Triple[], flameSize: number, puffs: number, rise: number) {
  const source = middle(flames);
  const quads = [
    { at: source, kind: QUAD_KIND.glow, size: GLOW_SIZE * flameSize },
    ...flames.map((at) => ({ at, kind: QUAD_KIND.flame, size: FLAME_SIZE * flameSize })),
    ...Array.from({ length: puffs }, () => ({ at: source, kind: QUAD_KIND.smoke, size: PUFF_SIZE * rise })),
  ];
  return plumeGeometry(quads, rise);
}

/** Flames at each spot under one column of drifting smoke, `rise` world units tall, in a single draw. */
export function Fire({
  flames,
  flameSize = 1,
  puffs,
  rise,
}: {
  flames: readonly Triple[];
  flameSize?: number;
  puffs: number;
  rise: number;
}) {
  const geometry = useDisposable(
    useMemo(() => fireGeometry(flames, flameSize, puffs, rise), [flames, flameSize, puffs, rise]),
  );
  return <mesh geometry={geometry} material={FIRE_MATERIAL} raycast={() => null} renderOrder={1} />;
}
