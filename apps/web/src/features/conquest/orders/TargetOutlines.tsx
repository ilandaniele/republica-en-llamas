import { CAPITAL } from '@republica/game-engine';
import { CAPITAL_INSET, MAP_PROVINCES } from '../palette.js';
import type { MapOrders } from './useMapOrders.js';

/** Destinations of the order being given, over the 2D map: gold to move, red to attack. */
export function TargetOutlines({ targets }: Pick<MapOrders, 'targets'>) {
  return (
    <g pointerEvents="none" aria-hidden="true">
      {[...targets].map(([id, kind]) => {
        const mark = {
          className: 'conquest-target',
          'data-target': kind,
          vectorEffect: 'non-scaling-stroke',
        } as const;
        return id === CAPITAL ? (
          <circle key={id} cx={CAPITAL_INSET.cx} cy={CAPITAL_INSET.cy} r={CAPITAL_INSET.r} {...mark} />
        ) : (
          <path key={id} d={MAP_PROVINCES.get(id)!.d} {...mark} />
        );
      })}
    </g>
  );
}
