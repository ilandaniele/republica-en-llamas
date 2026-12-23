import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Line } from '@react-three/drei';
import { BufferGeometry, LineBasicMaterial, MeshStandardMaterial } from 'three';
import { CONQUEST_MAP } from '../palette.js';
import { COUNTRY_BORDERS, GEO_LABELS, RIVERS } from '../map/geography.js';
import { parseRings } from '../map/rings.js';
import { neighbourGeometry } from './geometry.js';
import { PlaceLabel } from './PlaceLabel.js';
import { COUNTRY_RANK, ISLANDS_RANK, SEA_RANK } from './placeRanks.js';
import { Ribbons } from './Ribbons.js';
import { useDisposable } from './resources.js';
import { withRelief } from './relief.js';
import type { ReliefUniforms } from './relief.js';
import { drapedSegments, terrainY } from './terrainMesh.js';
import { BANK_COLOR, toWorld } from './world.js';

const LINE_OFFSET = 0.01;
const RIVER_COLOR = '#46696a';
const WATERWAYS = RIVERS.map(({ points, major }) => ({ line: points, reach: major ? 0.85 : 0.36 }));
const COUNTRY_BORDER = '#0a1520';
/** Background lines bend less often than the provinces': their relief is far from the camera. */
const BACKGROUND_STEP = 5;
const RANKS = { country: COUNTRY_RANK, sea: SEA_RANK, islands: ISLANDS_RANK } as const;
const LABEL_LIFT = 0.12;
/** Coastal seas are named beyond the home view, short of the whole continent. */
const COASTAL_REACH = 30;

function provinceBorders(): BufferGeometry {
  const rings = CONQUEST_MAP.provinces.flatMap(({ d }) => parseRings(d));
  return new BufferGeometry().setFromPoints(
    drapedSegments(
      rings.map((ring) => [...ring, ring[0]!]),
      LINE_OFFSET,
    ),
  );
}

function Neighbours({ relief }: { relief: ReliefUniforms }) {
  const geometry = useDisposable(neighbourGeometry());
  const top = useDisposable(
    useMemo(
      () =>
        withRelief(
          new MeshStandardMaterial({
            color: '#4b5546',
            roughness: 1,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          }),
          relief,
          0,
        ),
      [relief],
    ),
  );
  const cliff = useDisposable(
    useMemo(() => new MeshStandardMaterial({ color: BANK_COLOR, roughness: 1 }), []),
  );
  const materials = useMemo(() => [top, cliff], [top, cliff]);
  return <mesh geometry={geometry} material={materials} receiveShadow />;
}

function GeoLabels() {
  const { i18n } = useTranslation();
  const english = i18n.language?.startsWith('en');
  return GEO_LABELS.map(({ key, es, en, kind, at: [x, y], regional }) => {
    const [wx, wz] = toWorld(x, y);
    return (
      <PlaceLabel
        key={key}
        position={[wx, kind === 'sea' ? LABEL_LIFT : terrainY(x, y) + LABEL_LIFT, wz]}
        name={english ? en : es}
        kind={kind}
        {...RANKS[kind]}
        {...(regional && kind === 'sea' && { reach: COASTAL_REACH })}
      />
    );
  });
}

/** Everything that is not a province: the rest of South America, borders, rivers and place names. */
export function Landscape({ relief }: { relief: ReliefUniforms }) {
  const borders = useDisposable(useMemo(() => provinceBorders(), []));
  const borderMaterial = useDisposable(
    useMemo(() => new LineBasicMaterial({ color: '#0a1520', transparent: true, opacity: 0.55 }), []),
  );
  const countryBorders = useMemo(() => drapedSegments(COUNTRY_BORDERS, LINE_OFFSET, BACKGROUND_STEP), []);

  return (
    <>
      <Neighbours relief={relief} />
      <lineSegments geometry={borders} material={borderMaterial} />
      <Line
        segments
        points={countryBorders}
        color={COUNTRY_BORDER}
        lineWidth={1.8}
        transparent
        opacity={0.7}
      />
      <Ribbons ribbons={WATERWAYS} color={RIVER_COLOR} roughness={0.3} lift={0.005} meander={0.9} />
      <GeoLabels />
    </>
  );
}
