import { CAPITAL } from '@republica/game-engine';
import { MAP_PROVINCES, capitalInset, needsCapitalInset } from '../palette.js';
import type { MapOrders } from './mapOrders.js';

/** Destinations of the order being given, over the 2D map: gold to move, red to attack. */
export function TargetOutlines({ targets, k }: Pick<MapOrders, 'targets'> & { k: number }) {
  return (
    <g pointerEvents="none" aria-hidden="true">
      {[...targets].map(([id, kind]) => {
        const mark = {
          className: 'conquest-target',
          'data-target': kind,
          vectorEffect: 'non-scaling-stroke',
        } as const;
        return id === CAPITAL && needsCapitalInset(k) ? (
          <circle key={id} {...capitalInset(k)} {...mark} />
        ) : (
          <path key={id} d={MAP_PROVINCES.get(id)!.d} {...mark} />
        );
      })}
    </g>
  );
}
