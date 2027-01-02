import type { FieldUnit } from '@republica/game-engine';
import { useConquestStore } from '../../conquestStore.js';
import { useWorldStore } from '../worldStore.js';
import { moveOrder } from './orders.js';

/** Sends a unit, or the player when there is none, on its way with the map going along. */
export function useSendPiece() {
  const command = useConquestStore((s) => s.command);
  const aim = useWorldStore((s) => s.aim);
  const lookAt = useWorldStore((s) => s.lookAt);
  return (unit: FieldUnit | undefined, cell: number) => {
    command(moveOrder(unit, cell));
    aim(null);
    lookAt(cell, unit?.id ?? 'hero');
  };
}
