import { RUN_MODES, runModeOf } from '@republica/game-engine';
import type { RunConfig, RunMode } from '@republica/game-engine';
import { browserStorage } from '../lib/browserStorage.js';
import { createSyncMark } from '../lib/cloudSave/syncMark.js';

export const RUN_MARK_NAMES: Record<RunMode, string> = {
  classic: 'classic.cloud.v2',
  career: 'career.cloud.v1',
};

/** From when both modes shared one save. */
export const SHARED_MARK_NAME = 'classic.cloud.v1';

/**
 * Hands the shared mark to the mode of the run in this browser. The other mode only learns the account, so
 * that it downloads what is there. Without a run, either mode may owe the account its deletion.
 */
export function migrateSharedMark(runConfig: RunConfig | null): void {
  const shared = createSyncMark(SHARED_MARK_NAME);
  const userId = shared.owner();
  if (userId === null) return;
  const known = shared.read(userId);
  const localMode = runConfig && runModeOf(runConfig);
  for (const mode of RUN_MODES) {
    if (browserStorage.getItem(RUN_MARK_NAMES[mode]) !== null) continue;
    const isKnown = localMode === null || localMode === mode;
    createSyncMark(RUN_MARK_NAMES[mode]).write(userId, isKnown ? known : { revision: null, dirty: false });
  }
  shared.forget();
}
