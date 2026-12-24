import { useMemo } from 'react';
import type { MapMatter } from '../../world/mapWorld.js';
import { MapLabel } from '../MapLabel.js';
import { cellSpot } from './cells.js';

function Matter({ cell, name }: MapMatter) {
  const spot = useMemo(() => cellSpot(cell), [cell]);
  return (
    <group position={spot}>
      <MapLabel
        position={[0.12, 0.14, 0]}
        text="?"
        className="conquest-3d-matter"
        layer={2}
        data={{ matter: name }}
      />
    </group>
  );
}

/** Where the player left something open: going back brings its news sooner. */
export function Matters({ matters }: { matters: readonly MapMatter[] }) {
  return matters.map((matter) => <Matter key={matter.name} {...matter} />);
}
