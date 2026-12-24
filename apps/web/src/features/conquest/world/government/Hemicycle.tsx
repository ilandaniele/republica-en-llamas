import { useId, useMemo } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { isStriped, partyColor } from '../../../../components/country-map/palette.js';
import { HEMICYCLE, seatPoints, seatRadius, splitLine } from './seatPlan.js';
import type { SeatPoint } from './seatPlan.js';
import type { Seat, SeatVote } from './votes.js';

const { width, height } = HEMICYCLE;

function seatShape({ x, y }: SeatPoint, vote: SeatVote, radius: number): string {
  const r = vote === 'away' ? radius * 0.32 : vote === 'no' ? radius - 1.2 : radius;
  const ring = `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const arm = r * 0.42;
  return vote === 'no'
    ? `${ring}M${x - arm} ${y - arm}l${2 * arm} ${2 * arm}m0 ${-2 * arm}l${-2 * arm} ${2 * arm}`
    : ring;
}

function MajorityLine({ points, voting }: { points: readonly SeatPoint[]; voting: number }) {
  const { t } = useTranslation();
  const needed = Math.floor(voting / 2) + 1;
  const { from, to } = splitLine(points, Math.floor(voting / 2));
  return (
    <g className="gov-majority">
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
      <text x={to.x} y={to.y - 7} textAnchor="middle">
        {t('conquest.world.government.majority', { count: needed })}
      </text>
    </g>
  );
}

/** The chamber seat by seat; a new vote fills it from left to right. */
export function Hemicycle({
  game,
  seats,
  label,
  isRevealed,
}: {
  game: ConquestState;
  seats: readonly Seat[];
  label: string;
  /** Plays the count once. */
  isRevealed: boolean;
}) {
  const stripes = useId();
  const points = useMemo(() => seatPoints(seats.length), [seats.length]);
  const radius = seatRadius(seats.length);
  return (
    <svg
      className="gov-hemicycle"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      data-reveal={isRevealed}
    >
      <defs>
        <pattern
          id={stripes}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#fdf2f2" />
          <rect width="3.6" height="6" fill="#e5484d" />
        </pattern>
      </defs>
      {seats.map(({ party, vote }, index) => (
        <path
          key={index}
          className="gov-seat"
          data-vote={vote}
          d={seatShape(points[index]!, vote, radius)}
          style={
            {
              '--party': partyColor(party, game),
              '--order': index / seats.length,
              ...(vote === 'yes' && isStriped(party, game) && { fill: `url(#${stripes})` }),
            } as CSSProperties
          }
        />
      ))}
      <MajorityLine points={points} voting={seats.filter(({ vote }) => vote !== 'away').length} />
    </svg>
  );
}
