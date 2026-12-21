import { memo } from 'react';
import { useTranslation } from 'react-i18next';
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

/** Drawn under the provinces: sea depth, coastline and the neighbouring countries. */
export const MapBasemap = memo(function MapBasemap({ images }: { images: TerrainImages | null }) {
  return (
    <g pointerEvents="none" aria-hidden="true">
      {images && <TerrainImage href={images.sea} className="conquest-terrain" />}
      <path d={NEIGHBOURS_PATH} className="conquest-neighbours" vectorEffect="non-scaling-stroke" />
    </g>
  );
});

/** Drawn over the provinces: hillshade and snow, rivers and place names; never catches clicks. */
export const MapRelief = memo(function MapRelief({ images, k }: { images: TerrainImages | null; k: number }) {
  const { i18n } = useTranslation();
  const english = i18n.language?.startsWith('en');
  return (
    <g pointerEvents="none" aria-hidden="true">
      {images && <TerrainImage href={images.relief} className="conquest-terrain" />}
      {RIVER_PATHS.map(({ d, major }) => (
        <path key={d} d={d} className="conquest-river" data-major={major} vectorEffect="non-scaling-stroke" />
      ))}
      {GEO_LABELS.map(({ key, es, en, kind, at: [x, y], rotate }) => (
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
