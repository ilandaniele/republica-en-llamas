import { useMemo } from 'react';
import type { Vector3 } from 'three';
import type { ConquestProvince, ForceUnits } from '@republica/game-engine';
import type { GroundAt } from './ground.js';
import { Instances } from './Instances.js';
import type { MapModels } from './models.js';
import { troopFigures } from './garrison.js';

/** Tanks and soldiers, patrol cars, gendarmes or rebels: every type of a garrison with its own model. */
export function TroopFigures({
  units,
  force,
  models,
  origin,
  ground,
}: {
  units: ForceUnits;
  force: ConquestProvince['force'];
  models: MapModels;
  /** World position of the garrison's flag, before any lift of its province. */
  origin: Vector3;
  ground?: GroundAt | undefined;
}) {
  const squads = useMemo(() => {
    const figures = troopFigures(units);
    return [...new Set(figures.map(({ model }) => model))].map((model) => ({
      model,
      copies: figures.filter((figure) => figure.model === model),
    }));
  }, [units]);
  const material = force === 'foreign' ? models.forceMaterials.foreign : models.material;
  return squads.map(({ model, copies }) => (
    <Instances
      key={model}
      name={model}
      models={models}
      material={material}
      origin={origin}
      copies={copies}
      {...(ground && { ground })}
    />
  ));
}
