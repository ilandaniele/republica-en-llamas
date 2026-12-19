import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { Color, MathUtils, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import { CAPITAL } from '@republica/game-engine';
import type { ConquestProvince } from '@republica/game-engine';
import { SELECTED_LIFT, anchor3d, provinceGeometry, provinceOutlines, troopAnchor } from './geometry.js';
import { CapitalMarker } from './CapitalMarker.js';
import { TroopMarkers } from './TroopMarkers.js';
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
  stripes,
}: Pick<ProvinceBlockProps, 'color' | 'striped' | 'selected' | 'hovered'> & {
  stripes: MapResources['stripes'];
}) {
  const cap = useDisposable(
    useMemo(
      () =>
        new MeshStandardMaterial({
          roughness: 0.82,
          color: striped ? '#ffffff' : color,
          map: striped ? stripes : null,
          emissive: selected ? GOLD : '#ffffff',
          emissiveIntensity: selected ? 0.22 : hovered ? 0.1 : 0,
        }),
      [color, striped, selected, hovered, stripes],
    ),
  );
  const side = useDisposable(
    useMemo(
      () => new MeshStandardMaterial({ roughness: 0.95, color: new Color(color).multiplyScalar(0.5) }),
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
  const { province, height, selected, own, warMode, showCount, reducedMotion, resources, onSelect, onHover } =
    props;
  const { id } = province;
  const geometry = useDisposable(useMemo(() => provinceGeometry(id, height), [id, height]));
  const outlines = useMemo(
    () => (selected || own ? provinceOutlines(id, height) : []),
    [id, height, selected, own],
  );
  const anchor = useMemo(() => anchor3d(id, height), [id, height]);
  const troopBase = useMemo(() => troopAnchor(id, height), [id, height]);
  const materials = useProvinceMaterials({ ...props, stripes: resources.stripes });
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
      {id === CAPITAL && <CapitalMarker base={anchor} callout={warMode ? troopBase : null} />}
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
