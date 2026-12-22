import { memo, useMemo } from 'react';
import { Line } from '@react-three/drei';
import { roadPaths } from './campaign.js';
import { drawnHeight } from './ground.js';
import { drapedSegments } from './terrainMesh.js';

const ROAD_COLOR = '#d9b77a';
const ROAD_LIFT = 0.006;

/** Dirt roads linking neighbouring capitals: the routes armies march along. */
export const Roads = memo(function Roads() {
  const roads = useMemo(() => drapedSegments(roadPaths(), ROAD_LIFT, 2, drawnHeight), []);
  return (
    <Line
      segments
      points={roads}
      color={ROAD_COLOR}
      lineWidth={1.6}
      dashed
      dashSize={0.06}
      gapSize={0.035}
      transparent
      opacity={0.75}
      raycast={() => null}
    />
  );
});
