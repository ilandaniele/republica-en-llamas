import type { CloudSave } from './saveApi.js';
import type { SyncMark } from './syncMark.js';

export type SyncDecision = 'none' | 'in_sync' | 'push' | 'pull' | 'delete' | 'ask';

export interface SaveComparison<T> {
  isSame: (a: T, b: T) => boolean;
  /** Whether `later` is the same game as `earlier`, played further and without taking anything back. */
  continues: (later: T, earlier: T) => boolean;
  /** For games that keep no proof of it: whether the cloud looks like the same game, further on. */
  looksFurther?: (cloud: T, local: T) => boolean;
}

export const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export const startsWith = (longer: readonly unknown[], shorter: readonly unknown[]) =>
  sameJson(longer.slice(0, shorter.length), shorter);

/** With a game on one side only, the browser is right when only it moved since they last agreed. */
function decideAlone<T>(local: T | null, cloud: CloudSave<T> | null, mark: SyncMark): SyncDecision {
  if (!cloud) return local && mark.dirty ? 'push' : 'none';
  return mark.dirty && cloud.revision === mark.revision ? 'delete' : 'pull';
}

/**
 * What to do when the game in this browser and the one in the account meet:
 * - only this browser moved since they last agreed: this browser is right, deletions included;
 * - both are the same game at the same point: only something picked since then is worth sending;
 * - one is the other played further: the one played further wins;
 * - anything else: the player chooses.
 */
export function decideSync<T>(
  local: T | null,
  cloud: CloudSave<T> | null,
  mark: SyncMark,
  { isSame, continues, looksFurther }: SaveComparison<T>,
): SyncDecision {
  if (!local || !cloud) return decideAlone(local, cloud, mark);
  const seen = cloud.revision === mark.revision;
  const onlyLocalMoved = seen && mark.dirty;
  if (isSame(local, cloud.save)) return onlyLocalMoved ? 'push' : 'in_sync';
  if (onlyLocalMoved || continues(local, cloud.save)) return 'push';
  if (continues(cloud.save, local)) return 'pull';
  if (mark.dirty) return 'ask';
  if (looksFurther?.(cloud.save, local)) return 'pull';
  return seen ? 'push' : 'ask';
}
