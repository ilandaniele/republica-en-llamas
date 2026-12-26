import { useMemo } from 'react';
import { RIVERS, project } from '../map/geography.js';
import { FIRE_MATERIAL, QUAD_KIND } from './fireMaterial.js';
import { riverMaterial } from './graphics/riverMaterial.js';
import { plumeGeometry } from './plume.js';
import { useDisposable } from './resources.js';
import { ribbonGeometry } from './ribbon.js';
import { terrainY } from './terrainMesh.js';
import { toWorld } from './world.js';

const WATERWAYS = RIVERS.map(({ points, major }) => ({ line: points, reach: major ? 0.85 : 0.36 }));
const LIFT = 0.005;
const MEANDER = 0.9;

/** Falling water, by longitude and latitude, and how high its spray climbs: Iguazú, Yacyretá and El Chocón. */
const FALLS = [
  { at: project(-54.44, -25.69), rise: 0.11 },
  { at: project(-56.75, -27.5), rise: 0.06 },
  { at: project(-68.72, -39.27), rise: 0.05 },
] as const;
const PUFFS = 16;

function Spray({ at: [x, y], rise }: (typeof FALLS)[number]) {
  const [wx, wz] = toWorld(x, y);
  const geometry = useDisposable(
    useMemo(() => {
      const spot = (i: number) =>
        [Math.sin(i * 2.4) * rise * 0.3, 0, Math.cos(i * 2.4) * rise * 0.3] as const;
      const quads = Array.from({ length: PUFFS }, (_, i) => ({
        at: spot(i),
        kind: QUAD_KIND.mist,
        size: rise * 0.75,
      }));
      return plumeGeometry(quads, rise);
    }, [rise]),
  );
  return (
    <mesh
      position={[wx, terrainY(x, y), wz]}
      geometry={geometry}
      material={FIRE_MATERIAL}
      raycast={() => null}
      renderOrder={1}
    />
  );
}

/** Rivers that run, and the spray over the great falls and dams. */
export function Rivers() {
  const geometry = useDisposable(useMemo(() => ribbonGeometry(WATERWAYS, LIFT, MEANDER), []));
  const material = useDisposable(useMemo(() => riverMaterial(), []));
  return (
    <>
      <mesh geometry={geometry} material={material} receiveShadow raycast={() => null} />
      {FALLS.map((falls) => (
        <Spray key={falls.at.join()} {...falls} />
      ))}
    </>
  );
}
