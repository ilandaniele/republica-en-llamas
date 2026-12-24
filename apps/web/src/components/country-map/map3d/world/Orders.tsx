import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshBasicMaterial, RingGeometry, Vector3 } from 'three';
import type { Mesh } from 'three';
import { cellPoint, isSea } from '@republica/game-engine';
import type { MapGoal, MapWorld } from '../../world/mapWorld.js';
import { MapLabel } from '../MapLabel.js';
import { ribbonGeometry } from '../ribbon.js';
import { useDisposable } from '../resources.js';
import { useZoomScale } from '../zoomScale.js';
import { areaGeometry } from './areaGeometry.js';
import { cellSpot, surfaceAt } from './cells.js';

const GOLD = '#f7c948';
const PALE = '#dfe8f4';
const RED = '#ff6247';
const ROUTE_REACH = 0.9;
const ROUTE_LIFT = 0.02;

const flat = (color: string, opacity: number, vertexColors = false) =>
  new MeshBasicMaterial({
    color,
    opacity,
    vertexColors,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

/** The water the picked piece can cover today; land is marked by its own material. */
function SeaReach({ reach }: { reach: ReadonlySet<number> }) {
  const geometry = useDisposable(useMemo(() => areaGeometry([...reach].filter(isSea), '#ffffff'), [reach]));
  const ink = useDisposable(useMemo(() => flat('#a9dcff', 0.8, true), []));
  return <mesh geometry={geometry} material={ink} raycast={() => null} renderOrder={1} />;
}

function RouteLine({ cells, color, opacity }: { cells: readonly number[]; color: string; opacity: number }) {
  const geometry = useDisposable(
    useMemo(
      () =>
        ribbonGeometry(
          [{ line: cells.map((cell) => cellPoint(cell)), reach: ROUTE_REACH }],
          ROUTE_LIFT,
          0,
          (x, z) => surfaceAt(x, z).y,
        ),
      [cells],
    ),
  );
  const ink = useDisposable(useMemo(() => flat(color, opacity, true), [color, opacity]));
  return <mesh geometry={geometry} material={ink} raycast={() => null} renderOrder={2} />;
}

/** A ring on a cell: where the piece is headed, or an enemy within range. */
function CellRing({ cell, color, isSteady }: { cell: number; color: string; isSteady: boolean }) {
  const zoom = useZoomScale(1.9);
  const ring = useRef<Mesh>(null);
  const spot = useMemo(
    () =>
      cellSpot(cell)
        .clone()
        .add(new Vector3(0, 0.014, 0)),
    [cell],
  );
  const geometry = useDisposable(useMemo(() => new RingGeometry(0.075, 0.09, 48).rotateX(-Math.PI / 2), []));
  const ink = useDisposable(
    useMemo(
      () => new MeshBasicMaterial({ color, transparent: true, depthTest: false, toneMapped: false }),
      [color],
    ),
  );
  useFrame(({ clock }) => {
    if (ring.current && !isSteady) ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 5) * 0.08);
  });
  return (
    <group ref={zoom} position={spot}>
      <mesh ref={ring} geometry={geometry} material={ink} raycast={() => null} renderOrder={3} />
    </group>
  );
}

function GoalMark({ goal, isSteady }: { goal: MapGoal; isSteady: boolean }) {
  const { cell, route, isAttack, label } = goal;
  const color = isAttack ? RED : GOLD;
  const [today, later] = useMemo(
    () => (route ? [route.path.slice(0, route.today + 1), route.path.slice(route.today)] : [[], []]),
    [route],
  );
  const above = useMemo(
    () =>
      cellSpot(cell)
        .clone()
        .add(new Vector3(0, 0.02, 0.24)),
    [cell],
  );
  return (
    <>
      {today.length > 1 && <RouteLine cells={today} color={color} opacity={0.95} />}
      {later.length > 1 && <RouteLine cells={later} color={PALE} opacity={0.55} />}
      <CellRing cell={cell} color={color} isSteady={isSteady} />
      {label && (
        <MapLabel
          position={above}
          text={label}
          className="conquest-3d-goal"
          layer={5}
          data={{ attack: String(isAttack) }}
        />
      )}
    </>
  );
}

/** Where the picked piece can go today, whom it can hit, and the way to where the player points. */
export function Orders({ world, reducedMotion }: { world: MapWorld; reducedMotion: boolean }) {
  const { reach, prey, goal } = world;
  return (
    <>
      {reach.size > 0 && <SeaReach reach={reach} />}
      {prey
        .filter((cell) => cell !== goal?.cell)
        .map((cell) => (
          <CellRing key={cell} cell={cell} color={RED} isSteady={reducedMotion} />
        ))}
      {goal && <GoalMark goal={goal} isSteady={reducedMotion} />}
    </>
  );
}
