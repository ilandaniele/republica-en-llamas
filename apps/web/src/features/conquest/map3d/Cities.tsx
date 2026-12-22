import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import type { Matrix4, Vector3 } from 'three';
import { argentineCitySpots, neighbourCitySpots } from './campaign.js';
import { useMapModels } from './models.js';
import type { MapModels } from './models.js';
import { Buildings } from './Town.js';
import { placements } from './townLayout.js';
import { useZoomScale } from './zoomScale.js';

const CITY_SCALE = 1;
const MIN_BUILDINGS = 4;
const MAX_BUILDINGS = 30;
const LABEL_LIFT = 0.45;

function City({
  name,
  position,
  layout,
  models,
}: {
  name: string;
  position: Vector3;
  layout: { houses: Matrix4[]; tall: Matrix4[] };
  models: MapModels;
}) {
  const zoom = useZoomScale(CITY_SCALE);
  const { geometry, material } = models;
  return (
    <group position={position}>
      <group ref={zoom}>
        <Buildings layers={[[geometry.house, material]]} placements={layout.houses} />
        <Buildings layers={[[geometry.tower, material]]} placements={layout.tall} />
      </group>
      <Html position={[0, LABEL_LIFT, 0]} center zIndexRange={[1, 0]} pointerEvents="none">
        <span className="conquest-3d-place" data-kind="city">
          {name}
        </span>
      </Html>
    </group>
  );
}

/**
 * Argentina's big non-capital cities and those of Chile, Uruguay, Paraguay, Bolivia and Brazil: modern
 * skylines with their names; none until the models load.
 */
export function Cities() {
  const models = useMapModels();
  const cities = useMemo(
    () =>
      [...argentineCitySpots(), ...neighbourCitySpots()].map((city) => ({
        ...city,
        layout: placements(
          Math.round(MIN_BUILDINGS + Math.sqrt(city.size) * (MAX_BUILDINGS - MIN_BUILDINGS)),
          Math.round(city.size * 8),
          false,
        ),
      })),
    [],
  );
  if (!models) return null;
  return (
    <group raycast={() => null}>
      {cities.map(({ name, position, layout }) => (
        <City key={name} name={name} position={position} layout={layout} models={models} />
      ))}
    </group>
  );
}
