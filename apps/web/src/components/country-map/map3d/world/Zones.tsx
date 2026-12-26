import { useMemo } from 'react';
import type { MapZone } from '../../world/mapWorld.js';
import { ZONE_RING } from '../../map/warMarks.js';
import { MapLabel } from '../MapLabel.js';
import { CellRing } from './CellRing.js';
import { cellSpot } from './cells.js';

function Zone({ cell, owner, side, isNamed }: MapZone) {
  const spot = useMemo(() => cellSpot(cell), [cell]);
  return (
    <>
      <CellRing cell={cell} color={ZONE_RING[side]} size={2.4} isSteady />
      {isNamed && (
        <group position={spot}>
          <MapLabel
            position={[0, 0.02, 0.16]}
            text={owner}
            className="conquest-3d-zone"
            layer={1}
            data={{ side }}
          />
        </group>
      )}
    </>
  );
}

/** Ground held by an armed organisation. */
export function Zones({ zones }: { zones: readonly MapZone[] }) {
  return zones.map((zone) => <Zone key={zone.cell} {...zone} />);
}
