import { memo } from 'react';
import { CITY_LABEL_SIZE, visibleCities } from './cityLabels.js';

const DOT_RADIUS = 2.6;
const NAME_DROP = 11;

/** Named dots for the cities; more of them appear as the player zooms in. Never catches clicks. */
export const MapCities = memo(function MapCities({ k }: { k: number }) {
  return (
    <g pointerEvents="none" aria-hidden="true" className="conquest-cities">
      {visibleCities(k).map(({ name, at: [x, y], capital }) => (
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
