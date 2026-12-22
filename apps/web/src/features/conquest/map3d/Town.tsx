import { useMemo } from 'react';
import { CAPITAL_NAMES } from '../map/capitals.js';
import { PlaceLabel } from './PlaceLabel.js';
import { CITY_NAME_DROP, provincialCapitalRank } from './placeRanks.js';
import { squareHeight, townBase } from './townPlan.js';
import { ZoomGroup } from './ZoomGroup.js';
import { BUILDING_FACTOR } from './zoomScale.js';

/** Top of the mast in front of the seat of government. */
const MAST = { height: 0.112, front: 0.033 } as const;
const FLAG = { width: 0.085, height: 0.05 } as const;
const LABEL_OFFSET = [0, -0.04, 0.22] as const;

/** The governing party's banner over the provincial capital, and its name. */
export function Town({ id, size, color }: { id: string; size: number; color: string }) {
  const base = useMemo(() => townBase(id), [id]);
  const square = useMemo(() => squareHeight(id), [id]);
  return (
    <ZoomGroup position={base} base={1} max={BUILDING_FACTOR}>
      <mesh position={[FLAG.width / 2, square + MAST.height - FLAG.height / 2, MAST.front]}>
        <planeGeometry args={[FLAG.width, FLAG.height]} />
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
