import { CAPITAL } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { MAP_PROVINCES, capitalInset, partyFill } from '../palette.js';

/** Radius of the visible dot, as a share of the callout. */
const DOT = 0.55;
/** A finger's worth of room around it, in the same terms. */
const TOUCH = 2;

/** Pin over the river for CABA, a few map units wide: its party's colour, tied to the city by a line. */
export function CapitalInset({
  game,
  k,
  isSelected,
  onActivate,
}: {
  game: ConquestState;
  k: number;
  isSelected: boolean;
  /** Left out when something else on the map takes the clicks. */
  onActivate?: ((id: string) => void) | undefined;
}) {
  const { cx, cy, r } = capitalInset(k);
  const city = MAP_PROVINCES.get(CAPITAL)!;
  return (
    <g className="conquest-capital" data-selected={isSelected} aria-hidden="true">
      <line x1={city.cx} y1={city.cy} x2={cx} y2={cy} vectorEffect="non-scaling-stroke" />
      <circle
        cx={cx}
        cy={cy}
        r={r * DOT}
        fill={partyFill(game.provinces[CAPITAL]!.governor, game)}
        vectorEffect="non-scaling-stroke"
      />
      <circle
        className="conquest-capital-touch"
        cx={cx}
        cy={cy}
        r={r * TOUCH}
        onClick={onActivate && (() => onActivate(CAPITAL))}
        data-capital-inset
      />
    </g>
  );
}
