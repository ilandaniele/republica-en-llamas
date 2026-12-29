import { apiDelete, apiGet, apiSend } from '../api.js';
import type { SyncMark } from './syncMark.js';

export interface CloudSave<T> {
  save: T;
  revision: string;
  updatedAt: string;
}

export interface SaveApi<T> {
  /** The copy in the account of the game this browser has, or last had. */
  fetch: (local: T | null, mark: SyncMark) => Promise<CloudSave<T> | null>;
  put: (save: T, baseRevision: string | null) => Promise<{ revision: string }>;
  remove: (revision: string) => Promise<unknown>;
}

/** Reads the save the parameters name. One this version cannot read is left alone in the cloud. */
export async function readCloudSave<T>(
  path: string,
  params: Record<string, string>,
  parse: (value: unknown) => T | null,
): Promise<CloudSave<T> | null> {
  const query = new URLSearchParams(params).toString();
  const { cloud } = await apiGet<{ cloud: CloudSave<unknown> | null }>(`${path}?${query}`, {
    cache: 'no-store',
  });
  if (!cloud) return null;
  const save = parse(cloud.save);
  if (!save) throw new Error('Unreadable cloud save');
  return { ...cloud, save };
}

/** `slot` names the save to read, where an account keeps more than one; null when there is none to ask for. */
export function createSaveApi<T>(
  path: string,
  parse: (value: unknown) => T | null,
  slot: (local: T | null, mark: SyncMark) => Record<string, string> | null,
): SaveApi<T> {
  return {
    async fetch(local, mark) {
      const wanted = slot(local, mark);
      return wanted && readCloudSave(path, wanted, parse);
    },
    /** Writes over the given revision only; the server answers 409 when another device wrote first. */
    put: (save, baseRevision) => apiSend(path, { save, baseRevision }, 'PUT'),
    remove: (revision) => apiDelete(`${path}?${new URLSearchParams({ revision }).toString()}`),
  };
}
