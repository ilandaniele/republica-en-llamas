import { joinWorld, parseConquestSave } from '@republica/game-engine';
import type { ConquestSave } from '@republica/game-engine';

/** Reads a stored story; one from the board of 40 turns goes on in the living world, outside the ranking. */
export function readSave(value: unknown): ConquestSave | null {
  const save = parseConquestSave(value);
  if (!save) return null;
  const game = joinWorld(save.game);
  return game === save.game ? save : { game, record: null };
}
