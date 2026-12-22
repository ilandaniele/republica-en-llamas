import { parseConquestSave } from '@republica/game-engine';
import type { ConquestSave } from '@republica/game-engine';
import type { CloudSave } from './cloudApi.js';
import type { SyncMark } from './syncMark.js';

export type SyncDecision = 'none' | 'in_sync' | 'push' | 'pull' | 'delete' | 'ask';

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Whether `later` is the same game as `earlier`, played further and without taking anything back. */
function recordContinues(later: ConquestSave, earlier: ConquestSave): boolean {
  if (!later.record || !earlier.record || later.game.seed !== earlier.game.seed) return false;
  const { ticketId, setup, moves } = earlier.record;
  return (
    later.record.ticketId === ticketId &&
    sameJson(later.record.setup, setup) &&
    sameJson(later.record.moves.slice(0, moves.length), moves)
  );
}

/** Games without recorded moves: an untouched local copy is behind the same game at a later turn. */
function cloudOutranUntouchedCopy(cloud: ConquestSave, local: ConquestSave, mark: SyncMark): boolean {
  return !mark.dirty && cloud.game.seed === local.game.seed && cloud.game.turn > local.game.turn;
}

function isSameSave(a: ConquestSave, b: ConquestSave): boolean {
  if (a.record && b.record) return recordContinues(a, b) && recordContinues(b, a);
  return sameJson(parseConquestSave(a), parseConquestSave(b));
}

/**
 * What to do when the game in this browser and the one in the account meet:
 * - the cloud has not changed since this browser last saw it: this browser is right, deletions included;
 * - both are the same game at the same point: only an emblem picked since then is worth sending;
 * - one is the other played further: the one played further wins;
 * - anything else: the player chooses.
 */
export function decideSync(
  local: ConquestSave | null,
  cloud: CloudSave | null,
  mark: SyncMark,
): SyncDecision {
  if (!cloud) return local && mark.dirty ? 'push' : 'none';
  const seen = cloud.revision === mark.revision;
  if (!local) return seen && mark.dirty ? 'delete' : 'pull';
  if (isSameSave(local, cloud.save)) return seen && mark.dirty ? 'push' : 'in_sync';
  if (seen || recordContinues(local, cloud.save)) return 'push';
  if (recordContinues(cloud.save, local) || cloudOutranUntouchedCopy(cloud.save, local, mark)) return 'pull';
  return 'ask';
}
