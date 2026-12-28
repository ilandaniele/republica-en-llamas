import { PIN_SHAPES, RING } from '../../../../components/country-map/atlas/nationMarks.js';
import type { PinKind } from '../../../../components/country-map/atlas/nationMarks.js';

const DOT_SCALE = 0.42;

/** The same shape the globe pins on a country, for the list and the legend. */
export function NationMark({ kind }: { kind: PinKind }) {
  const { color, points, hasRing } = PIN_SHAPES[kind];
  const scale = hasRing || kind === 'neutral' ? DOT_SCALE : 1;
  const corners = points.map(([x, y]) => `${(x * scale).toFixed(3)},${(-y * scale).toFixed(3)}`).join(' ');
  return (
    <svg className="nations-mark" viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true">
      <polygon points={corners} fill={color} />
      {hasRing && (
        <circle
          r={((RING.inner + RING.outer) / 2) * DOT_SCALE}
          fill="none"
          stroke={color}
          strokeWidth={(RING.outer - RING.inner) * DOT_SCALE}
        />
      )}
    </svg>
  );
}
