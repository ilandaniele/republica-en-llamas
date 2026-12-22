import { parseConquestSave, parseEmblem } from '@republica/game-engine';
import type { ConquestRecord, ConquestSave, Emblem } from '@republica/game-engine';
import { apiDelete, apiGet, apiSend } from '../../../lib/api.js';
import type { ConquestTicket } from '../conquestStore.js';

const SAVE = 'conquest/save';
const TICKET_TIMEOUT_MS = 5000;

export interface CloudSave {
  save: ConquestSave;
  /** Missing when the save has no word about it: the server drops an emblem that does not fit. */
  emblem?: Emblem | null;
  revision: string;
  updatedAt: string;
}

export async function fetchCloudSave(): Promise<CloudSave | null> {
  const { cloud } = await apiGet<{
    cloud: { save: unknown; revision: string; updatedAt: string } | null;
  }>(SAVE, {
    cache: 'no-store',
  });
  if (!cloud) return null;
  const save = parseConquestSave(cloud.save);
  // A save this version cannot read is left alone in the cloud.
  if (!save) throw new Error('Unreadable cloud save');
  const { emblem } = cloud.save as { emblem?: unknown };
  return { ...cloud, save, ...(emblem !== undefined && { emblem: parseEmblem(emblem) }) };
}

/** Writes over the given revision only; the server answers 409 when another device wrote first. */
export function putCloudSave(
  save: ConquestSave,
  emblem: CloudSave['emblem'],
  baseRevision: string | null,
): Promise<{ revision: string }> {
  return apiSend(SAVE, { save: { ...save, emblem }, baseRevision }, 'PUT');
}

export function deleteCloudSave(revision: string): Promise<unknown> {
  return apiDelete(`${SAVE}?${new URLSearchParams({ revision }).toString()}`);
}

function timeout(ms: number): Promise<null> {
  return new Promise((resolve) => setTimeout(resolve, ms, null));
}

async function fetchTicket(): Promise<ConquestTicket | null> {
  try {
    const { ticketId, seed } = await apiSend<{ ticketId?: unknown; seed?: unknown }>('conquest/start', {});
    if (typeof ticketId !== 'string' || !Number.isSafeInteger(seed) || (seed as number) < 0) return null;
    return { id: ticketId, seed: seed as number };
  } catch {
    return null;
  }
}

/** A ticket for a ranked game, or null to play unranked: starting never depends on the server. */
export function requestConquestTicket(): Promise<ConquestTicket | null> {
  return Promise.race([fetchTicket(), timeout(TICKET_TIMEOUT_MS)]);
}

export function submitConquestRun(record: ConquestRecord): Promise<{ score: number }> {
  return apiSend('conquest/submit', record);
}
