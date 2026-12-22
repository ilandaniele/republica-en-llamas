import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import type { TroopDestination } from '@republica/game-engine';
import type { MapOrders } from '../orders/useMapOrders.js';
import { anchor3d } from './anchors.js';
import { provinceOutlines } from './geometry.js';

const TARGET_COLORS: Record<TroopDestination['kind'], string> = { move: '#f5d020', attack: '#ff6a4d' };
/** Above the terrain and the province's own outline. */
const LIFT = 0.03;
const RING = [0.17, 0.2, 40] as const;

function Target({ id, kind, height }: { id: string; kind: TroopDestination['kind']; height: number }) {
  const outlines = useMemo(() => provinceOutlines(id), [id]);
  const anchor = useMemo(() => anchor3d(id, height + LIFT), [id, height]);
  const color = TARGET_COLORS[kind];
  return (
    <>
      <group position={[0, LIFT, 0]}>
        {outlines.map((points, index) => (
          <Line key={index} points={points} color={color} lineWidth={4} raycast={() => null} />
        ))}
      </group>
      <mesh position={anchor} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null} renderOrder={3}>
        <ringGeometry args={[...RING]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} depthTest={false} toneMapped={false} />
      </mesh>
    </>
  );
}

/** Destinations of the order being given, on the 3D map: gold to move, red to attack. */
export function OrderTargets({
  targets,
  heights,
}: Pick<MapOrders, 'targets'> & { heights: Record<string, number> }) {
  return [...targets].map(([id, kind]) => <Target key={id} id={id} kind={kind} height={heights[id]!} />);
}
