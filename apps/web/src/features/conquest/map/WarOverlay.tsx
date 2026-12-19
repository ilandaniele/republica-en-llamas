import type { ConquestState } from '@republica/game-engine';
import { anchorOf } from '../palette.js';
import { ARROW_COLORS, arrowId } from './mapIds.js';
import { FORCE_BADGE, warArrows } from './warMarks.js';
import type { WarArrow } from './warMarks.js';

function ArrowLine({ arrow, k }: { arrow: WarArrow; k: number }) {
  const from = anchorOf(arrow.from);
  const to = anchorOf(arrow.to);
  const dx = to.cx - from.cx;
  const dy = to.cy - from.cy;
  const length = Math.hypot(dx, dy) || 1;
  const inset = 9 * k;
  return (
    <line
      x1={from.cx + (dx / length) * inset}
      y1={from.cy + (dy / length) * inset}
      x2={to.cx - (dx / length) * inset}
      y2={to.cy - (dy / length) * inset}
      stroke={ARROW_COLORS[arrow.kind]}
      strokeWidth={2}
      strokeDasharray={arrow.kind === 'move' ? '4 3' : undefined}
      vectorEffect="non-scaling-stroke"
      markerEnd={`url(#${arrowId(arrow.kind)})`}
      data-arrow={arrow.kind}
    />
  );
}

/** Troop counts per province and arrows for recent battles and possible moves. */
export function WarOverlay({
  game,
  selected,
  commanded,
  k,
  armyColors = {},
}: {
  game: ConquestState;
  selected: string | null;
  commanded: readonly string[];
  k: number;
  /** Online: a player's army is outlined in that player's party colour. */
  armyColors?: Readonly<Record<string, string>>;
}) {
  return (
    <g className="conquest-war-overlay" pointerEvents="none" aria-hidden="true">
      {warArrows(game, selected, commanded).map((arrow) => (
        <ArrowLine key={arrow.key} arrow={arrow} k={k} />
      ))}
      {Object.values(game.provinces).map((province) => {
        const anchor = anchorOf(province.id);
        const badge = FORCE_BADGE[province.force];
        const army = armyColors[province.id];
        return (
          <g
            key={province.id}
            transform={`translate(${anchor.cx} ${anchor.cy}) scale(${k})`}
            data-troops={province.id}
          >
            <rect
              x={-8}
              y={-6}
              width={16}
              height={12}
              rx={2}
              fill={badge.fill}
              stroke={army ?? badge.text}
              strokeWidth={army ? 1.8 : 0.8}
              data-army={army ? 'true' : undefined}
            />
            <text y={3.2} textAnchor="middle" fontSize={8.5} fill={badge.text} className="tabular-nums">
              {province.troops}
            </text>
          </g>
        );
      })}
    </g>
  );
}
