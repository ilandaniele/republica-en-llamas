import { parseConquestSave, parseEmblem } from '@republica/game-engine';
import type { ConquestRecord, ConquestSave, Emblem } from '@republica/game-engine';
import { apiSend } from '../../../lib/api.js';
import { createSaveApi } from '../../../lib/cloudSave/saveApi.js';
import type { CloudSave as CloudSaveOf } from '../../../lib/cloudSave/saveApi.js';

export interface SyncedSave extends ConquestSave {
  /** Missing when the save has no word about it: the server drops an emblem that does not fit. */
  emblem?: Emblem | null | undefined;
}

export type CloudSave = CloudSaveOf<SyncedSave>;

function parseSyncedSave(value: unknown): SyncedSave | null {
  const save = parseConquestSave(value);
  if (!save) return null;
  const { emblem } = value as { emblem?: unknown };
  return emblem === undefined ? save : { ...save, emblem: parseEmblem(emblem) };
}

export const conquestSaveApi = createSaveApi('conquest/save', parseSyncedSave);

export function submitConquestRun(record: ConquestRecord): Promise<{ score: number }> {
  return apiSend('conquest/submit', record);
}
