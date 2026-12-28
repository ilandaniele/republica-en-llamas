import { memo } from 'react';
import type { AtlasShapes } from './atlasShapes.js';
import './atlas.css';

/** The rest of the world on the flat map, under the more detailed scenery around Argentina. */
export const FlatAtlas = memo(function FlatAtlas({ atlas }: { atlas: AtlasShapes }) {
  const shapes = atlas.countries.filter(({ isScenery }) => !isScenery);
  return shapes.map(({ id, ground }) => (
    <path
      key={id}
      d={atlas.paths.get(id)}
      className="flat-land"
      fill={ground}
      vectorEffect="non-scaling-stroke"
    />
  ));
});
