/** What a country is to Argentina right now, the most pressing first. */
export const MARKS = ['war', 'tense', 'treaty', 'friend', 'neutral'] as const;
export type Mark = (typeof MARKS)[number];

export type PinKind = Mark | 'home';
type Point = readonly [x: number, y: number];

export interface PinShape {
  color: string;
  /** Pixels from the middle to the tip, on a globe of full size. */
  size: number;
  /** Corners in a circle of radius 1, with the first one up. */
  points: readonly Point[];
  hasRing?: boolean;
}

/** A star whose spikes go down to `inner`; with `inner` 1 it is a regular polygon. */
function star(spikes: number, inner: number): Point[] {
  const corners = inner === 1 ? spikes : spikes * 2;
  return Array.from({ length: corners }, (_, index) => {
    const angle = (index / corners) * Math.PI * 2;
    const radius = inner === 1 || index % 2 === 0 ? 1 : inner;
    return [Math.sin(angle) * radius, Math.cos(angle) * radius] as const;
  });
}

/** Every kind has its own shape and size, so that nobody needs the colour to tell them apart. */
export const PIN_SHAPES: Record<PinKind, PinShape> = {
  war: { color: '#ff5a47', size: 11, points: star(8, 0.52) },
  tense: { color: '#ff8f3d', size: 8.5, points: star(3, 1) },
  treaty: { color: '#8cbce6', size: 4.6, points: star(20, 1), hasRing: true },
  friend: { color: '#a5e0a8', size: 6.5, points: star(4, 1) },
  neutral: { color: '#dbe3ee', size: 2.9, points: star(14, 1) },
  home: { color: '#f7b733', size: 10, points: star(5, 0.45) },
};

export const RING = { inner: 1.6, outer: 2.1 } as const;
