import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { Color, MathUtils, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import { CAPITAL } from '@republica/game-engine';
import type { ConquestProvince } from '@republica/game-engine';
import { SELECTED_LIFT, anchor3d, provinceGeometry, provinceOutlines, troopAnchor } from './geometry.js';
import { withRelief } from './relief.js';
import { CapitalMarker } from './CapitalMarker.js';
import { TroopMarkers } from './TroopMarkers.js';
import { Town } from './Town.js';
import { Turmoil } from './Turmoil.js';
import { argentineCitySpots, inTurmoil, policed } from './campaign.js';
import { CityCluster } from './Cities.js';
import { PoliceLine } from './PoliceLine.js';
import { useDisposable } from './resources.js';
import type { MapResources } from './resources.js';

const GOLD = '#f5d020';
const OWN_OUTLINE = '#e8edf4';
const CLICK_SLOP_PX = 6;
const MAX_FRAME_DELTA = 1 / 30;

export interface ProvinceBlockProps {
  province: ConquestProvince;
  color: string;
  striped: boolean;
  height: number;
  selected: boolean;
  hovered: boolean;
  own: boolean;
  /** Province weight relative to the heaviest one, 0 to 1: how big its capital town is. */
  size: number;
  warMode: boolean;
  showCount: boolean;
  reducedMotion: boolean;
  resources: MapResources;
  onSelect: (id: string) => void;
  onHover?: ((id: string | null) => void) | undefined;
}

function useProvinceMaterials({
  color,
  striped,
  selected,
  hovered,
  resources,
}: Pick<ProvinceBlockProps, 'color' | 'striped' | 'selected' | 'hovered' | 'resources'>) {
  const cap = useDisposable(
    useMemo(
      () =>
        withRelief(
          new MeshStandardMaterial({
            roughness: 0.92,
            color: striped ? '#ffffff' : color,
            map: striped ? resources.stripes : null,
            emissive: selected ? GOLD : '#ffffff',
            emissiveIntensity: selected ? 0.16 : hovered ? 0.08 : 0,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          }),
          resources.relief,
        ),
      [color, striped, selected, hovered, resources],
    ),
  );
  const side = useDisposable(
    useMemo(
      () => new MeshStandardMaterial({ roughness: 1, color: new Color(color).multiplyScalar(0.35) }),
      [color],
    ),
  );
  return useMemo(() => [cap, side], [cap, side]);
}

/** Eases the selected province up and the previous one back down; snaps under reduced motion. */
function useLift(target: number, reducedMotion: boolean) {
  const group = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => invalidate(), [target, invalidate]);
  useFrame((_, delta) => {
    const node = group.current;
    if (!node || node.position.y === target) return;
    const next = MathUtils.damp(node.position.y, target, 14, Math.min(delta, MAX_FRAME_DELTA));
    node.position.y = reducedMotion || Math.abs(next - target) < 0.002 ? target : next;
    invalidate();
  });
  return group;
}

export function ProvinceBlock(props: ProvinceBlockProps) {
  const {
    province,
    height,
    selected,
    own,
    size,
    color,
    warMode,
    showCount,
    reducedMotion,
    resources,
    onSelect,
    onHover,
  } = props;
  const { id } = province;
  const geometry = useDisposable(useMemo(() => provinceGeometry(id), [id]));
  const outlines = useMemo(() => (selected || own ? provinceOutlines(id) : []), [id, selected, own]);
  const anchor = useMemo(() => anchor3d(id, height), [id, height]);
  const troopBase = useMemo(() => troopAnchor(id, height), [id, height]);
  const cities = useMemo(() => argentineCitySpots(id), [id]);
  const materials = useProvinceMaterials(props);
  const group = useLift(selected ? SELECTED_LIFT : 0, reducedMotion);

  const select = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta <= CLICK_SLOP_PX) onSelect(id);
  };
  const hover = onHover && {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      onHover(id);
    },
    onPointerOut: () => onHover(null),
  };

  return (
    <group ref={group} onClick={select} {...hover}>
      <mesh geometry={geometry} material={materials} />
      {outlines.map((points, index) => (
        <Line
          key={index}
          points={points}
          color={selected ? GOLD : OWN_OUTLINE}
          lineWidth={selected ? 3 : 2}
        />
      ))}
      {id === CAPITAL ? (
        <CapitalMarker base={anchor} callout={warMode ? troopBase : null} />
      ) : (
        <Town id={id} size={size} color={color} resources={resources} />
      )}
      {inTurmoil(province) && <Turmoil id={id} reducedMotion={reducedMotion} />}
      {policed(province) && <PoliceLine id={id} />}
      <CityCluster spots={cities} />
      {warMode && (
        <TroopMarkers
          province={province}
          base={troopBase}
          resources={resources}
          showCount={showCount}
          reducedMotion={reducedMotion}
        />
      )}
    </group>
  );
}
