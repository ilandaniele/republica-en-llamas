import { useMemo } from 'react';
import { CAPITAL_NAMES } from '../map/capitals.js';
import { PlaceLabel } from './PlaceLabel.js';
import { CITY_NAME_DROP, provincialCapitalRank } from './placeRanks.js';
import { townBase } from './settlements.js';
import { ZoomGroup } from './ZoomGroup.js';
import { BUILDING_FACTOR } from './zoomScale.js';

const KEEP_HEIGHT = 0.17;
const FLAG_WIDTH = 0.13;
const LABEL_OFFSET = [0, -0.04, 0.22] as const;

/** The governing party's banner over the provincial capital, and its name. */
export function Town({ id, size, color }: { id: string; size: number; color: string }) {
  const base = useMemo(() => townBase(id), [id]);
  return (
    <ZoomGroup position={base} base={1} max={BUILDING_FACTOR}>
      <mesh position={[FLAG_WIDTH / 2, KEEP_HEIGHT + 0.03, 0]}>
        <planeGeometry args={[FLAG_WIDTH, FLAG_WIDTH * 0.62]} />
        <meshBasicMaterial color={color} side={2} />
      </mesh>
      <PlaceLabel
        position={LABEL_OFFSET}
        name={CAPITAL_NAMES[id]!}
        kind="city"
        drop={CITY_NAME_DROP}
        {...provincialCapitalRank(size)}
      />
    </ZoomGroup>
  );
}
