import { commandedUnits, movableTroops } from '@republica/game-engine';
import type { ConquestState, UnitType } from '@republica/game-engine';

/** Troops picked on the map, waiting for a destination. */
export interface TroopOrder {
  from: string;
  unit: UnitType;
  amount: number;
}

export type TroopOrderChange = Partial<Pick<TroopOrder, 'unit' | 'amount'>>;

export interface TroopOrderControls {
  /** Picks troops of a province to send somewhere, all the player can move of one type. */
  startOrder: (from: string, unit?: UnitType) => void;
  updateOrder: (change: TroopOrderChange) => void;
  giveOrder: (to: string) => void;
  cancelOrder: () => void;
}

export function startTroopOrder(game: ConquestState, from: string, named?: UnitType): TroopOrder | null {
  const unit = named ?? commandedUnits(game, from).find((type) => movableTroops(game, from, type) > 0);
  return unit ? { from, unit, amount: movableTroops(game, from, unit) } : null;
}

/** Another type starts again with all of its troops. */
export function changeTroopOrder(
  game: ConquestState,
  order: TroopOrder,
  { unit = order.unit, amount }: TroopOrderChange,
): TroopOrder {
  return { ...order, unit, amount: amount ?? movableTroops(game, order.from, unit) };
}
