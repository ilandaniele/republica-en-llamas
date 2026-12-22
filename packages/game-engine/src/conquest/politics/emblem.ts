export const BUILT_IN_EMBLEMS = ['sun', 'star', 'wheat', 'gear', 'mountain', 'bridge'] as const;
export type BuiltInEmblem = (typeof BUILT_IN_EMBLEMS)[number];

/** A built-in drawing, or the player's own picture as a small re-encoded data URL. */
export type Emblem = { kind: 'builtin'; id: BuiltInEmblem } | { kind: 'picture'; src: string };

/** Hard cap for a stored picture, in encoded bytes. */
export const MAX_EMBLEM_BYTES = 24 * 1024;
export const MAX_EMBLEM_SRC_LENGTH = Math.ceil(MAX_EMBLEM_BYTES / 3) * 4 + 32;

/** Raster only, and the first bytes must be those of the declared format. */
const PICTURE = /^data:image\/(?:webp;base64,UklGR|jpeg;base64,\/9j\/)[A-Za-z0-9+/]+={0,2}$/;

/** Only what this app writes comes back: a known drawing or a small raster data URL. */
export function parseEmblem(value: unknown): Emblem | null {
  if (!value || typeof value !== 'object') return null;
  const { kind, id, src } = value as Record<string, unknown>;
  if (kind === 'builtin') {
    const known = BUILT_IN_EMBLEMS.find((emblem) => emblem === id);
    return known ? { kind, id: known } : null;
  }
  if (kind !== 'picture' || typeof src !== 'string') return null;
  return src.length <= MAX_EMBLEM_SRC_LENGTH && PICTURE.test(src) ? { kind, src } : null;
}
