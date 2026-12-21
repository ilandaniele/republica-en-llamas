import { memo, useMemo } from 'react';
import { Line } from '@react-three/drei';
import { roadPaths } from './campaign.js';

const ROAD_COLOR = '#d9b77a';

/** Dirt roads linking neighbouring capitals: the routes armies march along. */
export const Roads = memo(function Roads() {
  const roads = useMemo(() => roadPaths(), []);
  return (
    <group raycast={() => null}>
      {roads.map((points, index) => (
        <Line
          key={index}
          points={points}
          color={ROAD_COLOR}
          lineWidth={1.6}
          dashed
          dashSize={0.06}
          gapSize={0.035}
          transparent
          opacity={0.75}
          raycast={() => null}
        />
      ))}
    </group>
  );
});
