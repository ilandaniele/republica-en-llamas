import { useMemo } from 'react';
import type { ConquestProvince, ForceUnits } from '@republica/game-engine';
import { Instances } from './Instances.js';
import type { MapModels } from './models.js';
import { placed } from './placement.js';
import { troopFigures } from './garrison.js';

/** Tanks and soldiers, patrol cars, gendarmes or rebels: every type of a garrison with its own model. */
export function TroopFigures({
  units,
  force,
  models,
}: {
  units: ForceUnits;
  force: ConquestProvince['force'];
  models: MapModels;
}) {
  const squads = useMemo(() => {
    const figures = troopFigures(units);
    return [...new Set(figures.map(({ model }) => model))].map((model) => ({
      model,
      matrices: figures
        .filter((figure) => figure.model === model)
        .map(({ at, turn, scale }) => placed(at, turn, scale)),
    }));
  }, [units]);
  const material = force === 'foreign' ? models.forceMaterials.foreign : models.material;
  return squads.map(({ model, matrices }) => (
    <Instances key={model} geometry={models.geometry[model]} material={material} matrices={matrices} />
  ));
}
