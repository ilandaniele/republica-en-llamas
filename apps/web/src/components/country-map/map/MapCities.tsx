import { memo } from 'react';
import { cityAt } from '@republica/game-engine';
import type { MapRuin } from '../world/mapWorld.js';
import { CITY_LABEL_SIZE, visibleCities } from './cityLabels.js';

const DOT_RADIUS = 2.6;
const NAME_DROP = 11;
const NO_RUINS: readonly MapRuin[] = [];

/** Named dots for the standing cities; more of them appear as the player zooms in. Never catches clicks. */
export const MapCities = memo(function MapCities({
  k,
  ruins = NO_RUINS,
}: {
  k: number;
  ruins?: readonly MapRuin[] | undefined;
}) {
  const gone = new Set(ruins.map(({ cell }) => cityAt(cell)!.name));
  return (
    <g pointerEvents="none" aria-hidden="true" className="conquest-cities">
      {visibleCities(k)
        .filter(({ name }) => !gone.has(name))
        .map(({ name, at: [x, y], capital }) => (
          <g key={name} className="conquest-city" data-capital={capital}>
            <circle cx={x} cy={y} r={DOT_RADIUS * k} vectorEffect="non-scaling-stroke" />
            <text x={x} y={y + NAME_DROP * k} fontSize={CITY_LABEL_SIZE * k} strokeWidth={3 * k}>
              {name}
            </text>
          </g>
        ))}
    </g>
  );
});
