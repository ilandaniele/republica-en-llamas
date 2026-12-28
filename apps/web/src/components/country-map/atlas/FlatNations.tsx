import { memo, useMemo } from 'react';
import { project } from '../map/geography.js';
import { visibleLabels } from '../map3d/labelLayout.js';
import type { MapNation } from '../world/mapWorld.js';
import { WORLD_BOUNDS } from './atlas.js';
import type { AtlasShapes } from './atlasShapes.js';
import { PIN_SHAPES } from './nationMarks.js';
import type { PinKind } from './nationMarks.js';

const LETTER = 7;
const LINE = 13;
const PIN = 0.9;

const outlineOf = (kind: PinKind) => PIN_SHAPES[kind].points.map(([x, y]) => `${x},${-y}`).join(' ');

/** The names that fit at a zoom, the most pressing countries first. */
function named(nations: readonly MapNation[], unit: number): ReadonlySet<string> {
  const labels = nations.map(({ id, name, lon, lat }, index) => {
    const [x, y] = project(lon, lat);
    const spot = { x: (x - WORLD_BOUNDS.x) / unit, y: (y - WORLD_BOUNDS.y) / unit };
    const room = { width: name.length * LETTER, height: LINE * 2 };
    return { ...spot, ...room, id, depth: 0, forced: false, rank: -index };
  });
  return visibleLabels(labels, { width: Infinity, height: Infinity });
}

/** How every country stands with Argentina: its colour, a pin on its capital, and its name where it fits. */
export const FlatNations = memo(function FlatNations({
  atlas,
  nations,
  unit,
}: {
  atlas: AtlasShapes;
  nations: readonly MapNation[];
  /** Map units in a pixel of the screen. */
  unit: number;
}) {
  const names = useMemo(() => named(nations, unit), [nations, unit]);
  return (
    <g className="flat-nations">
      {nations
        .filter(({ mark }) => mark !== 'neutral' && mark !== 'home')
        .map(({ id, mark }) => (
          <path key={id} d={atlas.paths.get(id)} fill={PIN_SHAPES[mark].color} opacity={0.4} />
        ))}
      {[...nations].reverse().map(({ id, name, lon, lat, mark }) => {
        const [x, y] = project(lon, lat);
        const { color, size } = PIN_SHAPES[mark];
        return (
          <g key={id} transform={`translate(${x} ${y}) scale(${unit})`} data-nation={id}>
            <polygon points={outlineOf(mark)} transform={`scale(${size * PIN})`} fill={color} />
            {names.has(id) && (
              <text y={LINE + 4} data-home={mark === 'home'}>
                {name}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
});
