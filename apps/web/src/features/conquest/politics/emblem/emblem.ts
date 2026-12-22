import { parseEmblem } from '@republica/game-engine';
import type { Emblem } from '@republica/game-engine';
import { browserStorage } from '../../../../lib/browserStorage.js';

export const EMBLEM_STORAGE = 'conquest.emblem.v1';

export interface StoredEmblem {
  emblem: Emblem | null;
  /** False for pictures picked back when the game promised they would never leave the device. */
  mayTravel: boolean;
}

const NO_EMBLEM: StoredEmblem = { emblem: null, mayTravel: true };

export function loadEmblem(): StoredEmblem {
  try {
    const stored = JSON.parse(browserStorage.getItem(EMBLEM_STORAGE) ?? 'null') as { mayTravel?: unknown };
    const emblem = parseEmblem(stored);
    return emblem ? { emblem, mayTravel: emblem.kind === 'builtin' || stored.mayTravel === true } : NO_EMBLEM;
  } catch {
    return NO_EMBLEM;
  }
}

export function saveEmblem(emblem: Emblem | null): void {
  if (emblem) browserStorage.setItem(EMBLEM_STORAGE, JSON.stringify({ ...emblem, mayTravel: true }));
  else browserStorage.removeItem(EMBLEM_STORAGE);
}
