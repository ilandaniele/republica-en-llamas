import { parseConquestSave } from '@republica/game-engine';
import type { ConquestSave } from '@republica/game-engine';
import * as cloudSave from '../../../lib/cloudSave/decideSync.js';
import type { SaveComparison, SyncDecision } from '../../../lib/cloudSave/decideSync.js';
import type { SyncMark } from '../../../lib/cloudSave/syncMark.js';
import type { CloudSave } from './cloudApi.js';

const { sameJson, startsWith } = cloudSave;

/** A full log no longer grows with the game, so it cannot tell two of its turns apart. */
const isLogFull = ({ record }: ConquestSave): boolean => !!record && 'full' in record;

function recordContinues(later: ConquestSave, earlier: ConquestSave): boolean {
  if (!later.record || !earlier.record || later.game.seed !== earlier.game.seed) return false;
  if (isLogFull(earlier)) return false;
  const { ticketId, setup, moves } = earlier.record;
  return (
    later.record.ticketId === ticketId &&
    sameJson(later.record.setup, setup) &&
    startsWith(later.record.moves, moves)
  );
}

function isSameSave(a: ConquestSave, b: ConquestSave): boolean {
  if (a.record && b.record && !isLogFull(a) && !isLogFull(b))
    return recordContinues(a, b) && recordContinues(b, a);
  return sameJson(parseConquestSave(a), parseConquestSave(b));
}

export const conquestComparison: SaveComparison<ConquestSave> = {
  isSame: isSameSave,
  continues: recordContinues,
  looksFurther: (cloud, local) => cloud.game.seed === local.game.seed && cloud.game.turn > local.game.turn,
};

export function decideSync(
  local: ConquestSave | null,
  cloud: CloudSave | null,
  mark: SyncMark,
): SyncDecision {
  return cloudSave.decideSync(local, cloud, mark, conquestComparison);
}
