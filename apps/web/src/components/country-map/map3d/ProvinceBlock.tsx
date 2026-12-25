import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { MathUtils, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import { CAPITAL } from '@republica/game-engine';
import type { ConquestProvince } from '@republica/game-engine';
import { anchor3d, troopAnchor } from './anchors.js';
import { SELECTED_LIFT, provinceGeometry, provinceOutlines } from './geometry.js';
import { setProvinceLift } from './provinceLift.js';
import { withRelief } from './relief.js';
import { CapitalMarker } from './CapitalMarker.js';
import { TroopMarkers } from './TroopMarkers.js';
import { BANK_COLOR } from './world.js';
import { Town } from './Town.js';
import { argentineCitySpots } from './campaign.js';
import { CityNames } from './Cities.js';
import { Crowd } from './Crowd.js';
import { EventBeacon } from './EventBeacon.js';
import { StreetScenes } from './StreetScenes.js';
import { provinceSites, townNear } from './settlements.js';
import { provinceTownRadius } from './townPlan.js';
import { SPOTLIGHT_COLORS } from '../map/eventSpotlight.js';
import type { EventSpotlight } from '../map/eventSpotlight.js';
import type { MapPiece } from './useMapTaps.js';
import { useDisposable } from './resources.js';
import type { MapResources } from './resources.js';

const GOLD = '#f5d020';
const OWN_OUTLINE = '#e8edf4';
/** Room the Obelisco and its palaces take up, which is not a town. */
const MAX_FRAME_DELTA = 1 / 30;

export interface ProvinceBlockProps {
  province: ConquestProvince;
  color: string;
  striped: boolean;
  height: number;
  selected: boolean;
  /** Whether it rises over its neighbours while selected. */
  rises: boolean;
  hovered: boolean;
  /** Cities a bomb has erased, by their name or, for the capitals, their province. */
  razed: ReadonlySet<string>;
  /** Set while the current card, or what its answer changed, is about this province. */
  spotlight: EventSpotlight | null;
  own: boolean;
  /** Province weight relative to the heaviest one, 0 to 1: how big its capital town is. */
  size: number;
  /** Online: the party colour of the player whose army holds the province. */
  armyColor?: string | undefined;
  /** All of them in wartime; at peace, only the troops that take the player's orders. */
  showTroops: boolean;
  showCount: boolean;
  reducedMotion: boolean;
  resources: MapResources;
  onHover?: ((id: string | null) => void) | undefined;
}

function useProvinceMaterials({
  color,
  striped,
  hovered,
  accent,
  resources,
}: Pick<ProvinceBlockProps, 'color' | 'striped' | 'hovered' | 'resources'> & { accent: string | null }) {
  const cap = useDisposable(
    useMemo(
      () =>
        withRelief(
          new MeshStandardMaterial({
            roughness: 0.92,
            color: striped ? '#ffffff' : color,
            map: striped ? resources.stripes : null,
            emissive: accent ?? '#ffffff',
            emissiveIntensity: accent ? 0.16 : hovered ? 0.08 : 0,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          }),
          resources.relief,
        ),
      [color, striped, accent, hovered, resources],
    ),
  );
  const side = useDisposable(
    useMemo(() => new MeshStandardMaterial({ roughness: 1, color: BANK_COLOR }), []),
  );
  return useMemo(() => [cap, side], [cap, side]);
}

/** Eases the selected province up and the previous one back down; snaps under reduced motion. */
function useLift(id: string, target: number, reducedMotion: boolean) {
  const group = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => invalidate(), [target, invalidate]);
  useFrame((_, delta) => {
    const node = group.current;
    if (!node || node.position.y === target) return;
    const next = MathUtils.damp(node.position.y, target, 14, Math.min(delta, MAX_FRAME_DELTA));
    node.position.y = reducedMotion || Math.abs(next - target) < 0.002 ? target : next;
    setProvinceLift(id, node.position.y);
    invalidate();
  });
  useEffect(() => () => setProvinceLift(id, 0), [id]);
  return group;
}

export function ProvinceBlock(props: ProvinceBlockProps) {
  const {
    province,
    height,
    selected,
    rises,
    spotlight,
    own,
    size,
    color,
    razed,
    armyColor,
    showTroops,
    showCount,
    reducedMotion,
    resources,
    onHover,
  } = props;
  const { id } = province;
  const geometry = useDisposable(useMemo(() => provinceGeometry(id), [id]));
  const accent = spotlight ? SPOTLIGHT_COLORS[spotlight.tone] : selected ? GOLD : null;
  const outlined = accent !== null || own;
  const outlines = useMemo(() => (outlined ? provinceOutlines(id) : []), [id, outlined]);
  const anchor = useMemo(() => anchor3d(id, height), [id, height]);
  const troopBase = useMemo(() => troopAnchor(id, height), [id, height]);
  const cities = useMemo(() => argentineCitySpots(id).filter(({ name }) => !razed.has(name)), [id, razed]);
  const sites = useMemo(() => provinceSites(id, size, razed), [id, size, razed]);
  const materials = useProvinceMaterials({ ...props, accent });
  const group = useLift(id, selected && rises ? SELECTED_LIFT : 0, reducedMotion);

  const hover = onHover && {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      onHover(id);
    },
    onPointerOut: () => onHover(null),
  };

  return (
    <group ref={group} userData={{ province: id } satisfies MapPiece} {...hover}>
      <mesh geometry={geometry} material={materials} receiveShadow />
      {outlines.map((points, index) => (
        <Line
          key={index}
          points={points}
          color={accent ?? OWN_OUTLINE}
          lineWidth={spotlight ? 4 : selected ? 3 : 2}
        />
      ))}
      {!razed.has(id) && (
        <>
          {id === CAPITAL ? (
            <CapitalMarker base={anchor} callout={showTroops ? troopBase : null} />
          ) : (
            <Town id={id} size={size} color={color} />
          )}
          <StreetScenes
            province={province}
            townRadius={provinceTownRadius(id, size)}
            reducedMotion={reducedMotion}
          />
        </>
      )}
      {spotlight && <EventBeacon spotlight={spotlight} position={anchor} reducedMotion={reducedMotion} />}
      <Crowd sites={sites} nearDistance={townNear()} />
      <CityNames spots={cities} />
      {showTroops && (
        <TroopMarkers
          province={province}
          base={troopBase}
          resources={resources}
          armyColor={armyColor}
          showCount={showCount}
          reducedMotion={reducedMotion}
        />
      )}
    </group>
  );
}
