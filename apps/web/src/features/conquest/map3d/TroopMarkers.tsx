import { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Object3D } from 'three';
import type { InstancedMesh, Vector3 } from 'three';
import type { ConquestProvince } from '@republica/game-engine';
import { FORCE_BADGE } from '../map/warMarks.js';
import { UNIT_COLORS, unitSegments } from '../orders/unitMarks.js';
import { BADGE_HEIGHT, CLICK_SLOP_PX } from './geometry.js';
import { MapLabel } from './MapLabel.js';
import { useMapModels } from './models.js';
import type { MapResources } from './resources.js';
import { TroopFigures } from './TroopFigures.js';
import { ZoomGroup } from './ZoomGroup.js';

/** Plain pawns stand in until the models load, up to six; the badge carries the exact count. */
const MAX_PAWNS = 6;
const PAWN_RING = 0.11;
const POLE_HEIGHT = 0.3;
const FLAG = [0.12, 0.075] as const;
/** Armies shrink with the cities, but stay bigger than them so each type reads from afar. */
const TROOP_SCALE = 1.35;

/** Room around the garrison and its badge that picks it, comfortable for a finger. */
const PICK_RADIUS = 0.17;
const PICK_HEIGHT = BADGE_HEIGHT + 0.1;

const placer = new Object3D();

/** Strip at the foot of the badge with the colour of each type of troops. */
function unitStrip(province: ConquestProvince): string {
  const stops = unitSegments(province).map(
    ({ unit, from, to }) => `${UNIT_COLORS[unit]} ${from * 100}% ${to * 100}%`,
  );
  return stops.length ? `linear-gradient(to right, ${stops.join(', ')}) bottom / 100% 3px no-repeat` : '';
}

function Pawns({ province, resources }: { province: ConquestProvince; resources: MapResources }) {
  const pawns = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const count = Math.min(province.troops, MAX_PAWNS);

  useLayoutEffect(() => {
    const mesh = pawns.current!;
    for (let index = 0; index < count; index++) {
      const angle = (index / count) * Math.PI * 2 + Math.PI / 4;
      const radius = count === 1 ? 0 : PAWN_RING;
      placer.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      placer.updateMatrix();
      mesh.setMatrixAt(index, placer.matrix);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [count, resources, invalidate]);

  return (
    <instancedMesh
      ref={pawns}
      args={[resources.pawn, resources.pawnMaterials[province.force], MAX_PAWNS]}
      dispose={null}
    />
  );
}

export function TroopMarkers({
  province,
  base,
  resources,
  armyColor,
  showCount,
  reducedMotion,
  onPick,
}: {
  province: ConquestProvince;
  base: Vector3;
  resources: MapResources;
  /** Flies the flag and outlines the count in the colour of the player who commands the army. */
  armyColor?: string | undefined;
  showCount: boolean;
  reducedMotion: boolean;
  onPick: (id: string) => void;
}) {
  const models = useMapModels();
  const badge = FORCE_BADGE[province.force];
  const pick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta <= CLICK_SLOP_PX) onPick(province.id);
  };

  return (
    <group position={base} onClick={pick}>
      <ZoomGroup base={TROOP_SCALE}>
        {models && province.units ? (
          <TroopFigures units={province.units} force={province.force} models={models} />
        ) : (
          <Pawns province={province} resources={resources} />
        )}
        <mesh position={[0, POLE_HEIGHT / 2, 0]} material={resources.pawnMaterials[province.force]}>
          <cylinderGeometry args={[0.006, 0.006, POLE_HEIGHT, 5]} />
        </mesh>
        <mesh position={[FLAG[0] / 2, POLE_HEIGHT - FLAG[1] / 2, 0]}>
          <planeGeometry args={FLAG} />
          <meshBasicMaterial color={armyColor ?? badge.fill} side={2} />
        </mesh>
      </ZoomGroup>
      <mesh position={[0, PICK_HEIGHT / 2, 0]} visible={false}>
        <cylinderGeometry args={[PICK_RADIUS, PICK_RADIUS, PICK_HEIGHT, 8]} />
      </mesh>
      <MapLabel
        position={[0, BADGE_HEIGHT, 0]}
        text={String(province.troops)}
        className="conquest-3d-badge"
        layer={2}
        style={{
          background: [unitStrip(province), badge.fill].filter(Boolean).join(', '),
          paddingBottom: '3px',
          color: badge.text,
          borderColor: armyColor ?? badge.text,
          borderWidth: armyColor ? '2px' : '1px',
          opacity: showCount ? 1 : 0,
          transition: reducedMotion ? 'none' : 'opacity 160ms cubic-bezier(0.23, 1, 0.32, 1)',
        }}
        data={{ visible: String(showCount), troops: province.id }}
      />
    </group>
  );
}
