import { useMemo } from 'react';
import { Color, Vector3 } from 'three';
import { unproject } from '../map/geography.js';
import { treeSpots } from './campaign.js';
import { Crowd } from './Crowd.js';
import type { CrowdSite } from './crowdPlan.js';
import { placed } from './placement.js';
import { terrainY } from './terrainMesh.js';
import { toWorld } from './world.js';

/** Trees at the same reduced scale as the towns so a forest reads as a forest, not a few giants. */
const TREE_SCALE = 0.55;
/** South of this latitude the woods are Andean-Patagonian conifers; north of it, broadleaf forest. */
const CONIFER_LATITUDE = -38;
/** Woods are most of the map's triangles: only the ones right by the camera get their real shape. */
const TREE_NEAR = 6;
const SHADES = [0.8, 0.85, 0.9, 0.95, 1].map((light) => new Color(light, light, light));

function treeSites(): CrowdSite[] {
  return treeSpots().map(([x, y], index) => {
    const [wx, wz] = toWorld(x, y);
    const scale = TREE_SCALE * (0.7 + ((index * 7919) % 100) / 160);
    return {
      position: new Vector3(wx, terrainY(x, y), wz),
      zoom: false,
      props: [
        {
          model: unproject(x, y)[1] < CONIFER_LATITUDE ? 'pine' : 'broadleaf',
          matrix: placed([0, 0, 0], index * 1.3, scale),
          tint: SHADES[index % SHADES.length]!,
        },
      ],
    };
  });
}

/** Woods over the forest biomes: Blender pines and broadleaf trees up close, simple shapes elsewhere. */
export function Forests() {
  const sites = useMemo(() => treeSites(), []);
  return <Crowd sites={sites} nearDistance={TREE_NEAR} />;
}
