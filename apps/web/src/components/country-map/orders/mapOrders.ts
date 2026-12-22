import type { TroopDestination, UnitType } from '@republica/game-engine';

/** Troops picked on the map, waiting for a destination. */
export interface TroopOrder {
  from: string;
  unit: UnitType;
  amount: number;
}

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
