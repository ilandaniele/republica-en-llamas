export interface SeatPoint {
  x: number;
  y: number;
  angle: number;
}

export const HEMICYCLE = { width: 600, height: 322, cx: 300, cy: 308 } as const;
const OUTER = 270;

interface Shape {
  rows: number;
  inner: number;
  radius: number;
}

const shapeOf = (total: number): Shape =>
  total > 150 ? { rows: 9, inner: 128, radius: 7.4 } : { rows: 5, inner: 126, radius: 13 };

export const seatRadius = (total: number): number => shapeOf(total).radius;

const pointAt = (angle: number, radius: number) => ({
  x: HEMICYCLE.cx + Math.cos(angle) * radius,
  y: HEMICYCLE.cy - Math.sin(angle) * radius,
});

/** Seats on concentric rows, in order from the left end of the chamber to the right one. */
export function seatPoints(total: number): SeatPoint[] {
  const { rows, inner } = shapeOf(total);
  const radii = Array.from({ length: rows }, (_, row) => inner + ((OUTER - inner) * row) / (rows - 1));
  const length = radii.reduce((sum, radius) => sum + radius, 0);
  let placed = 0;
  let walked = 0;
  return radii
    .flatMap((radius) => {
      walked += radius;
      const count = Math.round((total * walked) / length) - placed;
      placed += count;
      return Array.from({ length: count }, (_, seat) => {
        const angle = Math.PI * (1 - seat / (count - 1));
        return { ...pointAt(angle, radius), angle };
      });
    })
    .sort((a, b) => b.angle - a.angle || a.x - b.x);
}

/** The line that splits the chamber after a number of seats. */
export function splitLine(points: readonly SeatPoint[], seats: number) {
  const angle = (points[seats - 1]!.angle + points[seats]!.angle) / 2;
  const { inner } = shapeOf(points.length);
  return { from: pointAt(angle, inner - 16), to: pointAt(angle, OUTER + 14) };
}
