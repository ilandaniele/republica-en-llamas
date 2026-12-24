import type { MapPiece } from './mapWorld.js';
import { UNIT_GLYPHS } from './unitGlyphs.js';

/** The drawing of a unit, or of the player, for buttons and lists. */
export function UnitIcon({ kind, size = 24 }: { kind: MapPiece['look']; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="unit-icon">
      <path
        d={UNIT_GLYPHS[kind]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
