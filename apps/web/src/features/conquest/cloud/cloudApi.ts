import { parseEmblem, parseTodaysWorld } from '@republica/game-engine';
import type { ConquestRecord, ConquestSave, Emblem, StoryRecord } from '@republica/game-engine';
import { apiSend } from '../../../lib/api.js';
import { createSaveApi, readCloudSave } from '../../../lib/cloudSave/saveApi.js';
import type { ConquestTicket } from '../conquestStore.js';
import { readSave } from '../readSave.js';
import type { CloudSave as CloudSaveOf } from '../../../lib/cloudSave/saveApi.js';

const TICKET_TIMEOUT_MS = 5000;

export type RankableRecord = ConquestRecord | StoryRecord;

export interface SyncedSave extends ConquestSave {
  /** Missing when the save has no word about it: the server drops an emblem that does not fit. */
  emblem?: Emblem | null | undefined;
}

export type CloudSave = CloudSaveOf<SyncedSave>;

function parseSyncedSave(value: unknown): SyncedSave | null {
  const save = readSave(value);
  if (!save) return null;
  const { emblem } = value as { emblem?: unknown };
  return emblem === undefined ? save : { ...save, emblem: parseEmblem(emblem) };
}

const SAVE_PATH = 'conquest/save';

/** The account keeps several games: this browser asks for the one it has open, or the one it last had. */
export const conquestSaveApi = createSaveApi(SAVE_PATH, parseSyncedSave, (local, { revision }) => {
  if (local) return { id: String(local.game.seed) };
  return revision ? { revision } : null;
});

export const fetchSavedGame = (id: number) => readCloudSave(SAVE_PATH, { id: String(id) }, parseSyncedSave);

function timeout(ms: number): Promise<null> {
  return new Promise((resolve) => setTimeout(resolve, ms, null));
}

async function fetchTicket(news: boolean): Promise<ConquestTicket | null> {
  try {
    const { ticketId, seed, today } = await apiSend<Partial<Record<string, unknown>>>('conquest/start', {
      news,
    });
    if (typeof ticketId !== 'string' || !Number.isSafeInteger(seed) || (seed as number) < 0) return null;
    return { id: ticketId, seed: seed as number, today: parseTodaysWorld(today) };
  } catch {
    return null;
  }
}

/** A ticket for a ranked game, or null to play unranked: starting never depends on the server. */
export function requestConquestTicket(news: boolean): Promise<ConquestTicket | null> {
  return Promise.race([fetchTicket(news), timeout(TICKET_TIMEOUT_MS)]);
}

export function submitConquestRun(record: RankableRecord): Promise<{ score: number }> {
  return apiSend('story' in record ? 'conquest/stories' : 'conquest/submit', record);
}
