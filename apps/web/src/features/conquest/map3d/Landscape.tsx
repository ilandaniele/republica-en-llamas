import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Html, Line } from '@react-three/drei';
import { BufferGeometry, LineBasicMaterial, MeshStandardMaterial } from 'three';
import { CONQUEST_MAP } from '../palette.js';
import { GEO_LABELS, NEIGHBOURS, RIVERS } from '../map/geography.js';
import { parseRings } from '../map/rings.js';
import { LAND_ARGENTINA, getTerrain, landAt } from '../map/terrain.js';
import { useDisposable } from './resources.js';
import { withRelief } from './relief.js';
import type { ReliefUniforms } from './relief.js';
import { drape, terrainGeometry, terrainY } from './terrainMesh.js';
import { toWorld } from './world.js';

const NEIGHBOUR_SPACING = 8;
/** Neighbours sit a hair below the provinces where their traced edges overlap Argentina. */
const NEIGHBOUR_LIFT = -0.015;
const LINE_OFFSET = 0.01;
const RIVER_COLOR = '#69acd4';
const LABEL_LIFT = 0.12;

function provinceBorders(): BufferGeometry {
  const segments = CONQUEST_MAP.provinces.flatMap(({ d }) =>
    parseRings(d).flatMap((ring) => {
      const points = drape([...ring, ring[0]!], LINE_OFFSET);
      return points.slice(1).flatMap((point, index) => [points[index]!, point]);
    }),
  );
  return new BufferGeometry().setFromPoints(segments);
}

function Neighbours({ relief }: { relief: ReliefUniforms }) {
  const geometry = useDisposable(
    useMemo(
      () =>
        terrainGeometry([...NEIGHBOURS], {
          spacing: NEIGHBOUR_SPACING,
          lift: NEIGHBOUR_LIFT,
          bottom: -0.03,
          hidden: ([x, y]) => landAt(getTerrain(), x, y) === LAND_ARGENTINA,
        }),
      [],
    ),
  );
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
          0.8,
          0.85,
        ),
      [relief],
    ),
  );
  const cliff = useDisposable(
    useMemo(() => new MeshStandardMaterial({ color: '#2a312a', roughness: 1 }), []),
  );
  const materials = useMemo(() => [top, cliff], [top, cliff]);
  return <mesh geometry={geometry} material={materials} />;
}

function GeoLabels() {
  const { i18n } = useTranslation();
  const english = i18n.language?.startsWith('en');
  return GEO_LABELS.map(({ key, es, en, kind, at: [x, y] }) => {
    const [wx, wz] = toWorld(x, y);
    return (
      <Html
        key={key}
        position={[wx, kind === 'sea' ? LABEL_LIFT : terrainY(x, y) + LABEL_LIFT, wz]}
        center
        zIndexRange={[1, 0]}
        pointerEvents="none"
      >
        <span className="conquest-3d-place" data-kind={kind}>
          {english ? en : es}
        </span>
      </Html>
    );
  });
}

/** Everything that is not a province: neighbouring countries, borders, rivers and place names. */
export function Landscape({ relief }: { relief: ReliefUniforms }) {
  const borders = useDisposable(useMemo(() => provinceBorders(), []));
  const borderMaterial = useDisposable(
    useMemo(() => new LineBasicMaterial({ color: '#0a1520', transparent: true, opacity: 0.55 }), []),
  );
  const rivers = useMemo(
    () => RIVERS.map(({ points, major }) => ({ major, points: drape(points, LINE_OFFSET) })),
    [],
  );

  return (
    <>
      <Neighbours relief={relief} />
      <lineSegments geometry={borders} material={borderMaterial} />
      {rivers.map(({ points, major }, index) => (
        <Line key={index} points={points} color={RIVER_COLOR} lineWidth={major ? 2 : 1.3} />
      ))}
      <GeoLabels />
    </>
  );
}
