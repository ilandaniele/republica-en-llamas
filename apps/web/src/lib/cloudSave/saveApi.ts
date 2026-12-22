import { apiDelete, apiGet, apiSend } from '../api.js';

export interface CloudSave<T> {
  save: T;
  revision: string;
  updatedAt: string;
}

export interface SaveApi<T> {
  fetch: () => Promise<CloudSave<T> | null>;
  put: (save: T, baseRevision: string | null) => Promise<{ revision: string }>;
  remove: (revision: string) => Promise<unknown>;
}

/** `slot` names the save to read, where an account keeps more than one: the others say which one they are. */
export function createSaveApi<T>(
  path: string,
  parse: (value: unknown) => T | null,
  slot?: Record<string, string>,
): SaveApi<T> {
  const readPath = slot ? `${path}?${new URLSearchParams(slot).toString()}` : path;
  return {
    async fetch() {
      const { cloud } = await apiGet<{ cloud: CloudSave<unknown> | null }>(readPath, {
        cache: 'no-store',
      });
      if (!cloud) return null;
      const save = parse(cloud.save);
      // A save this version cannot read is left alone in the cloud.
      if (!save) throw new Error('Unreadable cloud save');
      return { ...cloud, save };
    },
    /** Writes over the given revision only; the server answers 409 when another device wrote first. */
    put: (save, baseRevision) => apiSend(path, { save, baseRevision }, 'PUT'),
    remove: (revision) => apiDelete(`${path}?${new URLSearchParams({ revision }).toString()}`),
  };
}
