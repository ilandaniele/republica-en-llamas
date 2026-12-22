import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { neighbourCitySpots } from './campaign.js';
import { useMapModels } from './models.js';
import { Buildings } from './Town.js';
import { placements } from './townLayout.js';

const CITY_SCALE = 1.6;
const MIN_BUILDINGS = 3;
const MAX_BUILDINGS = 15;
const LABEL_LIFT = 0.55;

/** Cities of Chile, Uruguay, Paraguay, Bolivia and Brazil: modern skylines with their names; none until models load. */
export function NeighbourCities() {
  const models = useMapModels();
  const cities = useMemo(
    () =>
      neighbourCitySpots().map((city) => ({
        ...city,
        layout: placements(
          Math.round(MIN_BUILDINGS + Math.sqrt(city.size) * (MAX_BUILDINGS - MIN_BUILDINGS)),
          Math.round(city.size * 6),
          false,
        ),
      })),
    [],
  );
  if (!models) return null;
  const { geometry, material } = models;
  return (
    <group raycast={() => null}>
      {cities.map(({ name, position, layout }) => (
        <group key={name} position={position}>
          <group scale={CITY_SCALE}>
            <Buildings layers={[[geometry.house, material]]} placements={layout.houses} />
            <Buildings layers={[[geometry.tower, material]]} placements={layout.tall} />
          </group>
          <Html position={[0, LABEL_LIFT, 0]} center zIndexRange={[1, 0]} pointerEvents="none">
            <span className="conquest-3d-place" data-kind="city">
              {name}
            </span>
          </Html>
        </group>
      ))}
    </group>
  );
}
