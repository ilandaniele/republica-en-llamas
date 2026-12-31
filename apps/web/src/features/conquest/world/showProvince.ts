import { useConquestStore } from '../conquestStore.js';
import { useWorldStore } from './worldStore.js';

/** Opens a province in full: beside the map on a desk, over it on a phone. */
export function showProvince(province: string, isDesk: boolean) {
  const { visitTown, open } = useWorldStore.getState();
  useConquestStore.getState().select(province);
  visitTown(null);
  if (!isDesk) open('province');
}
