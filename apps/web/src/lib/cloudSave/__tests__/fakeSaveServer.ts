import { ApiError } from '../../api.js';

export interface Slot {
  save: unknown;
  revision: string;
  updatedAt: string;
}

const copy = (value: unknown) => JSON.parse(JSON.stringify(value)) as unknown;

/** The Worker's save endpoint: one slot, written only over the revision it holds. */
export function createFakeSaveServer(revisionPrefix = 'r') {
  const server = {
    slot: null as Slot | null,
    writes: 0,
    isOffline: false,
    store(save: unknown): { revision: string } {
      server.writes += 1;
      const revision = `${revisionPrefix}${server.writes}`;
      server.slot = { save: copy(save), revision, updatedAt: '2026-12-22T10:00:00Z' };
      return { revision };
    },
    apiGet: async () => {
      reach();
      return { cloud: server.slot };
    },
    apiSend: async (_path: string, body: unknown) => {
      const { save, baseRevision } = body as { save: unknown; baseRevision: string | null };
      reach();
      assertRevision(baseRevision);
      return server.store(save);
    },
    apiDelete: async (path: string) => {
      reach();
      assertRevision(new URLSearchParams(path.split('?')[1]).get('revision'));
      server.slot = null;
    },
  };
  function reach() {
    if (server.isOffline) throw new TypeError('Failed to fetch');
  }
  function assertRevision(revision: string | null) {
    if ((server.slot?.revision ?? null) !== revision) throw new ApiError(409, 'Save conflict');
  }
  return server;
}
