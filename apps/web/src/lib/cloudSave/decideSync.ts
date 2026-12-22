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

/**
 * What to do when the game in this browser and the one in the account meet:
 * - the cloud has not changed since this browser last saw it: this browser is right, deletions included;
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
  if (!cloud) return local && mark.dirty ? 'push' : 'none';
  const seen = cloud.revision === mark.revision;
  const onlyLocalMoved = seen && mark.dirty;
  if (!local) return onlyLocalMoved ? 'delete' : 'pull';
  if (isSame(local, cloud.save)) return onlyLocalMoved ? 'push' : 'in_sync';
  if (seen || continues(local, cloud.save)) return 'push';
  const isBehind = continues(cloud.save, local) || (!mark.dirty && looksFurther?.(cloud.save, local));
  return isBehind ? 'pull' : 'ask';
}
