import { browserStorage } from '../../../../lib/browserStorage.js';

export const BUILT_IN_EMBLEMS = ['sun', 'star', 'wheat', 'gear', 'mountain', 'bridge'] as const;
export type BuiltInEmblem = (typeof BUILT_IN_EMBLEMS)[number];

/** A built-in drawing, or the player's own picture as a small re-encoded data URL. */
export type Emblem = { kind: 'builtin'; id: BuiltInEmblem } | { kind: 'picture'; src: string };

export const EMBLEM_STORAGE = 'conquest.emblem.v1';
/** Hard cap for a stored picture, in encoded bytes. */
export const MAX_EMBLEM_BYTES = 24 * 1024;

const MAX_SRC_LENGTH = Math.ceil(MAX_EMBLEM_BYTES / 3) * 4 + 32;
const PICTURE = /^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/;

/** Only what this app writes comes back: a known drawing or a small raster data URL. */
export function parseEmblem(value: unknown): Emblem | null {
  if (!value || typeof value !== 'object') return null;
  const { kind, id, src } = value as Record<string, unknown>;
  if (kind === 'builtin') {
    const known = BUILT_IN_EMBLEMS.find((emblem) => emblem === id);
    return known ? { kind, id: known } : null;
  }
  if (kind !== 'picture' || typeof src !== 'string') return null;
  return src.length <= MAX_SRC_LENGTH && PICTURE.test(src) ? { kind, src } : null;
}

export function loadEmblem(): Emblem | null {
  try {
    return parseEmblem(JSON.parse(browserStorage.getItem(EMBLEM_STORAGE) ?? 'null'));
  } catch {
    return null;
  }
}

export function saveEmblem(emblem: Emblem | null): void {
  if (emblem) browserStorage.setItem(EMBLEM_STORAGE, JSON.stringify(emblem));
  else browserStorage.removeItem(EMBLEM_STORAGE);
}
