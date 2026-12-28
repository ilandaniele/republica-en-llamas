import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { LineBasicMaterial, MeshStandardMaterial } from 'three';
import type { AtlasShapes } from '../../atlas/atlasShapes.js';
import type { MapNation } from '../../world/mapWorld.js';
import { useDisposable } from '../resources.js';
import { useEarthPicture } from '../useEarthPicture.js';
import { createEdges, createLand, paintNations } from './landGeometry.js';

const NOBODY: readonly MapNation[] = [];

/** The other continents around the detailed scenery: two draw calls for the whole world. */
export function AtlasLand({
  atlas,
  nations = NOBODY,
}: {
  atlas: AtlasShapes;
  nations?: readonly MapNation[] | undefined;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const { map } = useEarthPicture();
  const land = useDisposable(useMemo(() => createLand(atlas), [atlas]));
  const edges = useDisposable(useMemo(() => createEdges(atlas), [atlas]));
  const ground = useDisposable(
    useMemo(() => new MeshStandardMaterial({ map, roughness: 1, vertexColors: true }), [map]),
  );
  const line = useDisposable(
    useMemo(() => new LineBasicMaterial({ color: '#0a1520', transparent: true, opacity: 0.55 }), []),
  );
  useEffect(() => {
    paintNations(land, atlas, nations);
    invalidate();
  }, [land, atlas, nations, invalidate]);
  return (
    <>
      <mesh geometry={land} material={ground} />
      <lineSegments geometry={edges} material={line} raycast={() => undefined} />
    </>
  );
}
