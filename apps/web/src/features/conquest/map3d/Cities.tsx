import { useMemo } from 'react';
import type { Matrix4, Vector3 } from 'three';
import { neighbourCitySpots } from './campaign.js';
import type { CitySpot } from './campaign.js';
import { useMapModels } from './models.js';
import type { MapModels } from './models.js';
import { PlaceLabel } from './MapLabel.js';
import { regionOfPoint } from './regions.js';
import type { Region } from './regions.js';
import { Buildings } from './Town.js';
import { placements } from './townLayout.js';
import type { BuildingKind } from './townLayout.js';
import { BUILDING_KINDS, buildingLayers } from './buildingLayers.js';
import { useZoomScale } from './zoomScale.js';

const CITY_SCALE = 1;
const MIN_BUILDINGS = 3;
const MAX_BUILDINGS = 22;
const LABEL_OFFSET = [0, -0.02, 0.09] as const;

function City({
  name,
  position,
  region,
  layout,
  models,
}: {
  name: string;
  position: Vector3;
  region: Region;
  layout: Record<BuildingKind, Matrix4[]>;
  models: MapModels;
}) {
  const zoom = useZoomScale(CITY_SCALE);
  const kinds = useMemo(() => buildingLayers(models, region), [models, region]);
  return (
    <group position={position}>
      <group ref={zoom}>
        {BUILDING_KINDS.map((kind) => (
          <Buildings key={kind} layers={kinds[kind]} placements={layout[kind]} />
        ))}
      </group>
      <PlaceLabel position={LABEL_OFFSET} name={name} kind="city" />
    </group>
  );
}

/** A set of modern skylines with their names; none until the models load. */
export function CityCluster({ spots }: { spots: readonly CitySpot[] }) {
  const models = useMapModels();
  const cities = useMemo(
    () =>
      spots.map((city) => ({
        ...city,
        region: regionOfPoint(city.point),
        layout: placements(
          Math.round(MIN_BUILDINGS + Math.sqrt(city.size) * (MAX_BUILDINGS - MIN_BUILDINGS)),
          Math.round(city.size * 5),
          false,
        ),
      })),
    [spots],
  );
  if (!models) return null;
  return (
    <group raycast={() => null}>
      {cities.map(({ name, position, region, layout }) => (
        <City key={name} name={name} position={position} region={region} layout={layout} models={models} />
      ))}
    </group>
  );
}

/** The cities of Chile, Uruguay, Paraguay, Bolivia and Brazil. Argentine ones ride on their province. */
export function Cities() {
  const spots = useMemo(() => neighbourCitySpots(), []);
  return <CityCluster spots={spots} />;
}
