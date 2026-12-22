import { useMemo } from 'react';
import { orderableProvinces, troopDestinations } from '@republica/game-engine';
import type { ConquestAction, ConquestState } from '@republica/game-engine';
import { useConquestPlay } from '../conquestPlay.js';
import type { ConquestPlay } from '../conquestPlay.js';
import type { MapOrders, TroopOrder } from '../../../components/country-map/orders/mapOrders.js';

export function orderAction({ from, unit, amount }: TroopOrder, to: string): ConquestAction {
  return { type: 'move_troops', from, to, unit, amount };
}

function orderTargets(
  game: ConquestState,
  order: TroopOrder | null,
  errorOf: ConquestPlay['errorOf'],
): MapOrders['targets'] {
  if (!order) return new Map();
  return new Map(
    troopDestinations(game, order.from)
      .filter(({ id }) => !errorOf(game, orderAction(order, id)))
      .map(({ id, kind }) => [id, kind]),
  );
}

/** Selecting troops on the map and sending them to a highlighted province, for the 2D and 3D maps alike. */
export function useMapOrders(
  game: ConquestState,
  order: TroopOrder | null,
  onSelect: (id: string) => void,
): MapOrders {
  const { errorOf, startOrder, giveOrder } = useConquestPlay();
  return useMemo(() => {
    const targets = orderTargets(game, order, errorOf);
    const orderable = new Set(game.isOver ? [] : orderableProvinces(game));
    const onProvince = (id: string) => (targets.has(id) ? giveOrder(id) : onSelect(id));
    const onTroops = (id: string) => (!order && orderable.has(id) ? startOrder(id) : onProvince(id));
    return { order, targets, orderable, onProvince, onTroops };
  }, [game, order, errorOf, startOrder, giveOrder, onSelect]);
}
