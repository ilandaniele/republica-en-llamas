import { useMemo } from 'react';
import { conquestActionError, orderableProvinces, troopDestinations } from '@republica/game-engine';
import type { ConquestAction, ConquestState, TroopDestination } from '@republica/game-engine';
import { useConquestStore } from '../conquestStore.js';
import type { TroopOrder } from '../conquestStore.js';

export interface MapOrders {
  order: TroopOrder | null;
  /** Where the order being given may go. */
  targets: ReadonlyMap<string, TroopDestination['kind']>;
  /** Provinces whose troops can be picked on the map. */
  orderable: ReadonlySet<string>;
  /** The player picked a province: a target takes the order, any other one is selected. */
  onProvince: (id: string) => void;
  /** The player picked the troops of a province. */
  onTroops: (id: string) => void;
}

export function orderAction({ from, unit, amount }: TroopOrder, to: string): ConquestAction {
  return { type: 'move_troops', from, to, unit, amount };
}

function orderTargets(game: ConquestState, order: TroopOrder | null): MapOrders['targets'] {
  if (!order) return new Map();
  return new Map(
    troopDestinations(game, order.from)
      .filter(({ id }) => !conquestActionError(game, orderAction(order, id)))
      .map(({ id, kind }) => [id, kind]),
  );
}

/** Selecting troops on the map and sending them to a highlighted province, for the 2D and 3D maps alike. */
export function useMapOrders(game: ConquestState, onSelect: (id: string) => void): MapOrders {
  const order = useConquestStore((s) => s.order);
  const startOrder = useConquestStore((s) => s.startOrder);
  const giveOrder = useConquestStore((s) => s.giveOrder);
  return useMemo(() => {
    const targets = orderTargets(game, order);
    const orderable = new Set(game.isOver ? [] : orderableProvinces(game));
    const onProvince = (id: string) => (targets.has(id) ? giveOrder(id) : onSelect(id));
    const onTroops = (id: string) => (!order && orderable.has(id) ? startOrder(id) : onProvince(id));
    return { order, targets, orderable, onProvince, onTroops };
  }, [game, order, startOrder, giveOrder, onSelect]);
}
