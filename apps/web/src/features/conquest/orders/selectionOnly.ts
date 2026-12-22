import type { MapOrders } from './useMapOrders.js';

const NO_TARGETS: MapOrders['targets'] = new Map();
const NO_TROOPS: MapOrders['orderable'] = new Set();

/** Map orders where there are none to give, as once an online turn is sent: picking anything selects its province. */
export const selectionOnly = (onSelect: (id: string) => void): MapOrders => ({
  order: null,
  targets: NO_TARGETS,
  orderable: NO_TROOPS,
  onProvince: onSelect,
  onTroops: onSelect,
});
