import type { ConquestState } from '@republica/game-engine';
import { anchorOf } from '../palette.js';
import { ARROW_COLORS, arrowId } from './mapIds.js';
import { UNIT_COLORS, unitSegments } from '../orders/unitMarks.js';
import type { MapOrders } from '../orders/mapOrders.js';
import { FORCE_BADGE, warArrows } from './warMarks.js';
import type { WarArrow } from './warMarks.js';

function ArrowLine({ arrow, k }: { arrow: WarArrow; k: number }) {
  const from = anchorOf(arrow.from, k);
  const to = anchorOf(arrow.to, k);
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

const BADGE_WIDTH = 16;
/** A finger's worth of room around a badge the player can pick. */
const TOUCH = { x: -14, y: -13, width: 28, height: 27 };

/** Troop counts per province, by type, and arrows for recent battles and possible moves. */
export function WarOverlay({
  game,
  selected,
  commanded,
  k,
  armyColors = {},
  orderable,
  onTroops,
}: {
  game: ConquestState;
  selected: string | null;
  commanded: readonly string[];
  k: number;
  /** Online: a player's army is outlined in that player's party colour. */
  armyColors?: Readonly<Record<string, string>>;
  onTroops: MapOrders['onTroops'];
  /** Troops the player can pick on the map; at peace only those are shown. */
  orderable: MapOrders['orderable'];
}) {
  const shown = Object.values(game.provinces).filter(({ id }) => game.warMode || orderable.has(id));
  return (
    <g className="conquest-war-overlay" pointerEvents="none" aria-hidden="true">
      {warArrows(game, selected, commanded).map((arrow) => (
        <ArrowLine key={arrow.key} arrow={arrow} k={k} />
      ))}
      {shown.map((province) => {
        const anchor = anchorOf(province.id, k);
        const badge = FORCE_BADGE[province.force];
        const army = armyColors[province.id];
        const pickable = orderable.has(province.id);
        return (
          <g
            key={province.id}
            transform={`translate(${anchor.cx} ${anchor.cy}) scale(${k})`}
            data-troops={province.id}
            {...(pickable && {
              className: 'conquest-troop-badge',
              pointerEvents: 'all',
              onClick: () => onTroops(province.id),
            })}
          >
            {pickable && <rect {...TOUCH} fill="none" />}
            <rect
              x={-BADGE_WIDTH / 2}
              y={-6}
              width={BADGE_WIDTH}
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
            {unitSegments(province).map(({ unit, from, to }) => (
              <rect
                key={unit}
                x={(from - 0.5) * BADGE_WIDTH}
                y={6.8}
                width={(to - from) * BADGE_WIDTH}
                height={2.4}
                fill={UNIT_COLORS[unit]}
                data-unit={unit}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}
