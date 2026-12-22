import { useMemo } from 'react';
import { Instances } from './Instances.js';
import { placed } from './placement.js';
import { useMapModels } from './models.js';
import { RURAL_HOME, provinceRegion, ruralSpots } from './regions.js';

/** Same reduced scale as the woods around them. */
const HOMESTEAD_SCALE = 0.55;

/** The estancias, ranchos, timber houses or cabins of a province, riding on its block. */
export function Countryside({ id }: { id: string }) {
  const models = useMapModels();
  const homesteads = useMemo(
    () => ruralSpots(id).map(({ position, turn }) => placed(position.toArray(), turn, HOMESTEAD_SCALE)),
    [id],
  );
  if (!models) return null;
  return (
    <Instances
      geometry={models.geometry[RURAL_HOME[provinceRegion(id)]]}
      material={models.material}
      matrices={homesteads}
    />
  );
}
