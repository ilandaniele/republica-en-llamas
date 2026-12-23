import { useMemo } from 'react';
import type { DataTexture } from 'three';
import { Crowd } from './Crowd.js';
import { clearings } from './groundMarks.js';
import { treeSites } from './sceneSites.js';

/** Woods are most of the map's triangles: only the ones right by the camera get their real shape. */
const TREE_NEAR = 5;

/** Woods over the forest biomes: Blender pines and broadleaf trees up close, simple shapes elsewhere. */
export function Forests({ marks }: { marks: DataTexture }) {
  const sites = useMemo(() => treeSites(clearings(marks)), [marks]);
  return <Crowd sites={sites} nearDistance={TREE_NEAR} />;
}
