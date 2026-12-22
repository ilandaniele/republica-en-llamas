import { parseConquestSave } from '@republica/game-engine';
import type { ConquestRecord, ConquestSave } from '@republica/game-engine';
import { apiSend } from '../../../lib/api.js';
import { createSaveApi } from '../../../lib/cloudSave/saveApi.js';
import type { CloudSave as CloudSaveOf } from '../../../lib/cloudSave/saveApi.js';
import type { ConquestTicket } from '../conquestStore.js';

const TICKET_TIMEOUT_MS = 5000;

export type CloudSave = CloudSaveOf<ConquestSave>;

export const conquestSaveApi = createSaveApi('conquest/save', parseConquestSave);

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

export function submitConquestRun({ ticketId, setup, moves }: ConquestRecord): Promise<{ score: number }> {
  return apiSend('conquest/submit', { ticketId, setup, moves });
}
