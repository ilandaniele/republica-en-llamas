import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { capitalCell, cellPoint } from '@republica/game-engine';
import { visibleNames } from '../map/cityLabels.js';
import { FORCE_BADGE, ZONE_RING } from '../map/warMarks.js';
import { ASIDE } from './useFlatTaps.js';
import { asideOf } from './mapWorld.js';
import type { MapGoal, MapPiece, MapWorld } from './mapWorld.js';
import { pieceToken } from './unitPictures.js';
import './flatWorld.css';

const CELL = 8;
const HERO_COLOR = '#f7b733';
/** Zoom factor under which the places show up. */
const SITES_FROM = 0.6;
/** Less ash than this is not worth a stain. */
const VISIBLE_ASH = 15;
const at = (cell: number) => `translate(${cellPoint(cell).join(' ')})`;
const squares = (cells: Iterable<number>) =>
  [...cells]
    .map((cell) => {
      const [x, y] = cellPoint(cell);
      return `M${x - CELL / 2} ${y - CELL / 2}h${CELL}v${CELL}h-${CELL}z`;
    })
    .join('');
const line = (cells: readonly number[]) => cells.map((cell) => cellPoint(cell).join(',')).join(' ');

/** The player comes last, over everybody else. */
const onTop = (pieces: readonly MapPiece[]) =>
  [...pieces].sort((a, b) => Number(a.id === 'hero') - Number(b.id === 'hero'));

/** The two sizes of a token, in pixels: the player's own stands taller than the rest. */
const TOKEN = { hero: 62, unit: 50 } as const;
/** How much of a token is above the middle of its cell. */
const TOKEN_RISE = 0.66;

function FlatPiece({ piece, isPicked, k }: { piece: MapPiece; isPicked: boolean; k: number }) {
  const { t } = useTranslation();
  const { side, look, strength, id, cell, name, isEnemy } = piece;
  const isHero = id === 'hero';
  const size = isHero ? TOKEN.hero : TOKEN.unit;
  const [x, y] = asideOf(piece);
  const label = isEnemy ? t('conquest.play.enemy', { name }) : name;
  return (
    <g className="flat-piece" style={{ transform: at(cell).replace(/([\d.-]+) ([\d.-]+)/, '$1px, $2px') }}>
      <g
        transform={`scale(${k}) translate(${x * ASIDE} ${y * ASIDE})`}
        data-picked={isPicked}
        data-piece={id}
        role="img"
        aria-label={strength ? `${label}, ${strength}` : label}
      >
        {isEnemy && <EnemyRing />}
        <ellipse
          cy="12"
          rx={size * 0.4}
          ry={size * 0.17}
          className="flat-base"
          fill={isHero ? HERO_COLOR : FORCE_BADGE[side].fill}
        />
        <image href={pieceToken(look)} x={-size / 2} y={-size * TOKEN_RISE} width={size} height={size} />
        {strength !== undefined && (
          <g className="flat-strength">
            <rect x="-10" y="15" width="20" height="14" rx="7" fill={FORCE_BADGE[side].fill} />
            <text y="25.5" fill={FORCE_BADGE[side].text}>
              {strength}
            </text>
          </g>
        )}
        {isHero && (
          <text y="38" className="flat-hero-name">
            {name}
          </text>
        )}
      </g>
    </g>
  );
}

/** Two red rings around whoever fights the player, which throb to be seen at a glance. */
function EnemyRing() {
  return (
    <g className="flat-enemy">
      <circle r="27" />
      <circle r="33" />
    </g>
  );
}

/** A city that is gone, one about to go, and the provinces under the ash. */
function FlatAftermath({ world, k }: { world: MapWorld; k: number }) {
  const { ruins, incoming, fallout } = world;
  return (
    <>
      {Object.entries(fallout)
        .filter(([, level]) => level >= VISIBLE_ASH)
        .map(([province, level]) => (
          <circle
            key={province}
            r={16 + level * 0.5}
            transform={at(capitalCell(province))}
            className="flat-ash"
            opacity={level / 100}
          />
        ))}
      {ruins.map(({ cell, name }) => (
        <g
          key={cell}
          transform={`${at(cell)} scale(${k})`}
          className="flat-ruin"
          role="img"
          aria-label={name}
        >
          <circle r="11" />
          <path d="M-6 -6 6 6M6 -6-6 6" />
          <text y="24">{name}</text>
        </g>
      ))}
      {incoming && (
        <g transform={`${at(incoming.cell)} scale(${k})`} className="flat-incoming">
          <circle r="22" />
          <circle r="13" />
          <text y="38">{incoming.label}</text>
        </g>
      )}
    </>
  );
}

function FlatGoal({ goal, k }: { goal: MapGoal; k: number }) {
  const { cell, route, isAttack, isUnderWay, label } = goal;
  const isReachedFromBelow = !!route && cellPoint(route.path[0]!)[1] > cellPoint(cell)[1];
  return (
    <g className="flat-goal" data-attack={isAttack} data-under-way={isUnderWay}>
      {route && (
        <>
          <polyline points={line(route.path.slice(route.today))} data-later />
          <polyline points={line(route.path.slice(0, route.today + 1))} />
        </>
      )}
      <g transform={`${at(cell)} scale(${k})`}>
        <circle r="13" />
        <text y={isReachedFromBelow ? -20 : 28}>{label}</text>
      </g>
    </g>
  );
}

/** The living world over the flat map, drawn at the same size at any zoom. */
export function FlatWorld({ world, k }: { world: MapWorld; k: number }) {
  const { reach, prey, goal, trips, picked, scars, sites, matters, zones, garrisons, cardCell } = world;
  const area = useMemo(() => squares(reach), [reach]);
  const showsSites = k < SITES_FROM;
  const named = useMemo(
    () =>
      visibleNames(
        sites.map(({ name, cell }) => ({ name, at: cellPoint(cell) })),
        k,
      ),
    [sites, k],
  );
  return (
    <g className="flat-world">
      <path d={area} className="flat-reach" />
      <FlatAftermath world={world} k={k} />
      {showsSites &&
        sites.map(({ id, cell, name }) => (
          <g key={id} transform={`${at(cell)} scale(${k})`} className="flat-site">
            <rect x="-4" y="-4" width="8" height="8" rx="2" />
            {named.has(name) && <text y="15">{name}</text>}
          </g>
        ))}
      {zones.map(({ cell, side, owner, isNamed }) => (
        <g
          key={cell}
          transform={`${at(cell)} scale(${k})`}
          className="flat-zone"
          role="img"
          aria-label={owner}
        >
          <circle r="15" stroke={ZONE_RING[side]} />
          {isNamed && <text y="28">{owner}</text>}
        </g>
      ))}
      {garrisons.map(({ province, cell, troops, force }) => (
        <g key={province} transform={`${at(cell)} scale(${k})`} className="flat-garrison">
          <rect x="-10" y="-26" width="20" height="14" rx="4" fill={FORCE_BADGE[force].fill} />
          <text y="-15.5" fill={FORCE_BADGE[force].text}>
            {troops}
          </text>
        </g>
      ))}
      {scars.map(({ kind, cell }) => (
        <g key={`${kind}-${cell}`} transform={`${at(cell)} scale(${k})`} className="flat-scar">
          <path d="M0 -13 3 -5 11 -8 6 0 12 6 4 5 1 13 -3 5 -11 8 -6 1 -12 -5 -4 -5z" />
        </g>
      ))}
      {matters.map(({ cell, name }) => (
        <g
          key={name}
          transform={`${at(cell)} scale(${k})`}
          className="flat-matter"
          role="img"
          aria-label={name}
        >
          <circle cx="16" cy="-16" r="8" />
          <text x="16" y="-12">
            ?
          </text>
        </g>
      ))}
      {trips.map((trip) => (
        <FlatGoal key={trip.id} goal={trip} k={k} />
      ))}
      {goal && <FlatGoal goal={goal} k={k} />}
      {prey.map((cell) => (
        <circle key={cell} r={15 * k} transform={at(cell)} className="flat-prey" />
      ))}
      {onTop(world.pieces).map((piece) => (
        <FlatPiece key={piece.id} piece={piece} isPicked={picked === piece.id} k={k} />
      ))}
      {cardCell !== null && (
        <circle r={20 * k} transform={at(cardCell)} className="flat-card" vectorEffect="non-scaling-stroke" />
      )}
    </g>
  );
}
