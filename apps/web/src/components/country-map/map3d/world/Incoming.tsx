import { useMemo } from 'react';
import { Vector3 } from 'three';
import type { MapTarget } from '../../world/mapWorld.js';
import { MapLabel } from '../MapLabel.js';
import { CellRing, RED } from './CellRing.js';
import { cellSpot } from './cells.js';

/** The city a missile is flying to. */
export function Incoming({ target, reducedMotion }: { target: MapTarget; reducedMotion: boolean }) {
  const above = useMemo(
    () =>
      cellSpot(target.cell)
        .clone()
        .add(new Vector3(0, 0.02, 0.3)),
    [target.cell],
  );
  return (
    <>
      <CellRing cell={target.cell} color={RED} size={3.4} isSteady={reducedMotion} />
      <MapLabel
        position={above}
        text={target.label}
        className="conquest-3d-goal"
        layer={6}
        data={{ attack: 'true' }}
      />
    </>
  );
}
