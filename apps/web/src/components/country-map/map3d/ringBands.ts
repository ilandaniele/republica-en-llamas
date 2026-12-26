import type { Point, Ring } from '../map/rings.js';

type Edge = readonly [from: Point, to: Point];

const bandOf = (y: number, height: number) => Math.floor(y / height);

/** Edges of a ring sorted by horizontal bands, so a point is compared with the few beside it and not with all. */
export class RingBands {
  private readonly bands = new Map<number, Edge[]>();

  /** `height` of each band is also the farthest that `isNear` can look. */
  constructor(
    ring: Ring,
    private readonly height: number,
  ) {
    ring.forEach((to, index) => {
      const from = ring.at(index - 1)!;
      const [top, bottom] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
      for (let band = bandOf(top - height, height); band <= bandOf(bottom + height, height); band++) {
        const edges = this.bands.get(band);
        if (edges) edges.push([from, to]);
        else this.bands.set(band, [[from, to]]);
      }
    });
  }

  private beside(y: number): readonly Edge[] {
    return this.bands.get(bandOf(y, this.height)) ?? [];
  }

  contains([x, y]: Point): boolean {
    let inside = false;
    for (const [[ax, ay], [bx, by]] of this.beside(y)) {
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    }
    return inside;
  }

  /** Whether the outline passes closer than `room` to a point. */
  isNear([x, y]: Point, room: number): boolean {
    return this.beside(y).some(([[ax, ay], [bx, by]]) => {
      const [dx, dy] = [bx - ax, by - ay];
      const along = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
      const t = Math.max(0, Math.min(1, along));
      return Math.hypot(x - ax - t * dx, y - ay - t * dy) <= room;
    });
  }
}
