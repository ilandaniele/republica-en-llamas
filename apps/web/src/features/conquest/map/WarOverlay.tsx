import type { ConquestForce, ConquestState } from '@republica/game-engine';
import { anchorOf } from '../palette.js';
import { ARROW_COLORS, arrowId } from './mapIds.js';
import type { ArrowKind } from './mapIds.js';

const FORCE_BADGE: Record<ConquestForce, { fill: string; text: string }> = {
  state: { fill: '#0f2035', text: '#f5d020' },
  rebels: { fill: '#2a0c0c', text: '#ffb8b8' },
  foreign: { fill: '#1d1d1d', text: '#e0e0e0' },
  resistance: { fill: '#3a2a05', text: '#fbe98e' },
};

interface Arrow {
  key: string;
  from: string;
  to: string;
  kind: ArrowKind;
}

function arrowsFor(game: ConquestState, selected: string | null, commanded: readonly string[]): Arrow[] {
  const battles: Arrow[] = game.log.flatMap((entry, index) =>
    entry.kind === 'battle' && entry.turn >= game.turn - 1
      ? [{ key: `battle-${index}`, from: entry.from, to: entry.to, kind: entry.won ? 'won' : 'held' }]
      : [],
  );
  const moves: Arrow[] =
    selected && commanded.includes(selected) && game.provinces[selected]!.troops > 1
      ? game.provinces[selected]!.adjacent.map((to) => ({
          key: `move-${to}`,
          from: selected,
          to,
          kind: 'move',
        }))
      : [];
  return [...battles, ...moves];
}

function ArrowLine({ arrow, k }: { arrow: Arrow; k: number }) {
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
}: {
  game: ConquestState;
  selected: string | null;
  commanded: readonly string[];
  k: number;
}) {
  return (
    <g className="conquest-war-overlay" pointerEvents="none" aria-hidden="true">
      {arrowsFor(game, selected, commanded).map((arrow) => (
        <ArrowLine key={arrow.key} arrow={arrow} k={k} />
      ))}
      {Object.values(game.provinces).map((province) => {
        const anchor = anchorOf(province.id);
        const badge = FORCE_BADGE[province.force];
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
              stroke={badge.text}
              strokeWidth={0.8}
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
