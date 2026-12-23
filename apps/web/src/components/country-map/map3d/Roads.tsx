import { memo, useMemo } from 'react';
import { roadPaths } from './campaign.js';
import { Ribbons } from './Ribbons.js';

const ROAD_REACH = 0.34;

/** Highways linking neighbouring capitals: the routes armies march along. */
export const Roads = memo(function Roads() {
  const roads = useMemo(() => roadPaths().map((line) => ({ line, reach: ROAD_REACH })), []);
  return <Ribbons ribbons={roads} color="#8d7a5c" roughness={1} lift={0.004} opacity={0.85} />;
});
