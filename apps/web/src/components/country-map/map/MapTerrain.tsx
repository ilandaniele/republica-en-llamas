import { memo } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { WORLD_BOUNDS } from '../atlas/atlas.js';
import { GEO_LABELS, NEIGHBOURS, RIVERS } from './geography.js';
import { linePath, ringPath } from './rings.js';
import { TERRAIN_BOUNDS } from './terrain.js';
import type { TerrainImages } from './terrainImages.js';

const NEIGHBOURS_PATH = NEIGHBOURS.map(ringPath).join('');
const RIVER_PATHS = RIVERS.map(({ points, major }) => ({ d: linePath(points), major }));
const LABEL_SIZE = { country: 11, sea: 10, islands: 8 } as const;

function TerrainImage({ href, className }: { href: string; className: string }) {
  return (
    <image
      href={href}
      className={className}
      x={TERRAIN_BOUNDS.x}
      y={TERRAIN_BOUNDS.y}
      width={TERRAIN_BOUNDS.width}
      height={TERRAIN_BOUNDS.height}
      preserveAspectRatio="none"
      aria-hidden="true"
    />
  );
}

/** Drawn under the provinces: sea depth, the rest of the world, coastline and the neighbouring countries. */
export function MapBasemap({ images, children }: { images: TerrainImages | null; children: ReactNode }) {
  return (
    <g pointerEvents="none" aria-hidden="true">
      <rect
        x={WORLD_BOUNDS.x - WORLD_BOUNDS.width}
        y={WORLD_BOUNDS.y - WORLD_BOUNDS.height}
        width={WORLD_BOUNDS.width * 3}
        height={WORLD_BOUNDS.height * 3}
        className="conquest-ocean"
      />
      {images && <TerrainImage href={images.sea} className="conquest-terrain" />}
      {children}
      <path d={NEIGHBOURS_PATH} className="conquest-neighbours" vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/** Drawn over the provinces: hillshade and snow, rivers and place names; never catches clicks. */
export const MapRelief = memo(function MapRelief({
  images,
  k,
  isClose,
}: {
  images: TerrainImages | null;
  k: number;
  isClose: boolean;
}) {
  const { i18n } = useTranslation();
  const english = i18n.language?.startsWith('en');
  return (
    <g pointerEvents="none" aria-hidden="true">
      {images && <TerrainImage href={images.relief} className="conquest-terrain" />}
      {(isClose ? RIVER_PATHS : []).map(({ d, major }) => (
        <path key={d} d={d} className="conquest-river" data-major={major} vectorEffect="non-scaling-stroke" />
      ))}
      {(isClose ? GEO_LABELS : []).map(({ key, es, en, kind, at: [x, y], rotate }) => (
        <text
          key={key}
          x={x}
          y={y}
          className="conquest-geo-label"
          data-kind={kind}
          fontSize={LABEL_SIZE[kind] * k}
          transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
        >
          {english ? en : es}
        </text>
      ))}
    </g>
  );
});
