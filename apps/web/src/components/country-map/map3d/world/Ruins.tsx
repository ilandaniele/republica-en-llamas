import { useMemo } from 'react';
import type { MapRuin } from '../../world/mapWorld.js';
import { Fire } from '../Fire.js';
import { Model } from '../Model.js';
import type { MapModels } from '../models.js';
import { PlaceLabel } from '../PlaceLabel.js';
import { CITY_NAME_DROP, NATIONAL_CAPITAL_RANK } from '../placeRanks.js';
import { ZoomGroup } from '../ZoomGroup.js';
import { BUILDING_FACTOR } from '../zoomScale.js';
import { cellSpot } from './cells.js';

/** As wide as the city it replaced. */
const SCALE = 2.3;
const LABEL_OFFSET = [0, 0, 0.3] as const;
const EMBERS = [
  [0.14, 0.02, 0.1],
  [-0.16, 0.02, -0.04],
  [0.03, 0.02, -0.17],
] as const;

function Ruin({ ruin, models, reducedMotion }: { ruin: MapRuin; models: MapModels; reducedMotion: boolean }) {
  const spot = useMemo(() => cellSpot(ruin.cell), [ruin.cell]);
  return (
    <ZoomGroup position={spot} base={1} max={BUILDING_FACTOR}>
      <group scale={SCALE}>
        <Model name="crater" models={models} rotation={[0, ruin.cell % 6, 0]} />
      </group>
      <Fire flames={EMBERS} flameSize={0.2} puffs={12} rise={0.5} reducedMotion={reducedMotion} />
      <PlaceLabel
        position={LABEL_OFFSET}
        name={ruin.name}
        kind="ruin"
        drop={CITY_NAME_DROP}
        {...NATIONAL_CAPITAL_RANK}
      />
    </ZoomGroup>
  );
}

/** The craters where whole cities stood. */
export function Ruins({
  ruins,
  models,
  reducedMotion,
}: {
  ruins: readonly MapRuin[];
  models: MapModels;
  reducedMotion: boolean;
}) {
  return ruins.map((ruin) => (
    <Ruin key={ruin.cell} ruin={ruin} models={models} reducedMotion={reducedMotion} />
  ));
}
