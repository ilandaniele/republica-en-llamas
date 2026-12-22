export type Point = [number, number];
export type Ring = Point[];

/** The map paths only use absolute M, L and Z commands; each subpath is one ring (islands, no holes). */
export function parseRings(d: string): Ring[] {
  const rings: Ring[] = [];
  for (const [, command, args] of d.matchAll(/([MLZ])([^MLZ]*)/g)) {
    if (command === 'Z') continue;
    const [x, y] = args!
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (command === 'M') rings.push([]);
    rings.at(-1)!.push([x!, y!]);
  }
  return rings.filter((ring) => ring.length >= 3);
}

export function ringPath(ring: Ring): string {
  return `M${ring.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

export function linePath(points: Ring): string {
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
}

export function pointInRing([x, y]: Point, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Positive when the ring runs clockwise on screen (SVG y points down). */
export function signedArea(ring: Ring): number {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += ring[j]![0] * ring[i]![1] - ring[i]![0] * ring[j]![1];
  }
  return area / 2;
}
