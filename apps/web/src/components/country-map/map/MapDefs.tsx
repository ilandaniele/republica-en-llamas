import { CONQUEST_PARTY_COLORS } from '@republica/game-engine';
import { UCR_PATTERN_ID } from '../palette.js';
import { ARROW_COLORS, FOREIGN_PATTERN_ID, REBELS_PATTERN_ID, arrowId } from './mapIds.js';
import type { ArrowKind } from './mapIds.js';

export function MapDefs() {
  return (
    <defs>
      <pattern
        id={UCR_PATTERN_ID}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="6" height="6" fill={CONQUEST_PARTY_COLORS.ucr} />
        <rect width="2" height="6" fill="#fdf2f2" />
      </pattern>
      <pattern
        id={REBELS_PATTERN_ID}
        width="5"
        height="5"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-45)"
      >
        <rect width="2.2" height="5" fill="#0b0f14" fillOpacity="0.75" />
      </pattern>
      <pattern id={FOREIGN_PATTERN_ID} width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 0H6V6" fill="none" stroke="#0b0f14" strokeOpacity="0.8" strokeWidth="1.4" />
      </pattern>
      {(Object.keys(ARROW_COLORS) as ArrowKind[]).map((kind) => (
        <marker
          key={kind}
          id={arrowId(kind)}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="4"
          markerHeight="4"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10Z" fill={ARROW_COLORS[kind]} />
        </marker>
      ))}
    </defs>
  );
}
