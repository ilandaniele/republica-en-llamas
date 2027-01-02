import { useMemo } from 'react';
import { MeshBasicMaterial, Vector3 } from 'three';
import { cellPoint, isSea } from '@republica/game-engine';
import type { MapGoal, MapWorld } from '../../world/mapWorld.js';
import { MapLabel } from '../MapLabel.js';
import { ribbonGeometry } from '../ribbon.js';
import { useDisposable } from '../resources.js';
import { areaGeometry } from './areaGeometry.js';
import { CellRing, RED } from './CellRing.js';
import { cellSpot, surfaceAt } from './cells.js';
import { routeMaterial } from './routeMaterial.js';

const GOLD = '#f7c948';
const PALE = '#dfe8f4';
const ROUTE_REACH = 0.9;
const ROUTE_LIFT = 0.02;
const NIGHT_SIZE = 0.8;
/** The label stands on the far side of the goal, clear of whoever is on the way. */
const LABEL_GAP = 0.24;

const waterTint = () =>
  new MeshBasicMaterial({
    color: '#a9dcff',
    opacity: 0.8,
    vertexColors: true,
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
  const ink = useDisposable(useMemo(() => waterTint(), []));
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
  const ink = useDisposable(useMemo(() => routeMaterial(color, opacity), [color, opacity]));
  return <mesh geometry={geometry} material={ink} raycast={() => null} renderOrder={2} />;
}

/** Where a long journey sleeps on the way. */
const nightsOf = ({ route, cell }: MapGoal): number[] =>
  route
    ? route.stops
        .filter((stop) => stop > 0)
        .map((stop) => route.path[stop]!)
        .filter((stop) => stop !== cell)
    : [];

function GoalMark({ goal, isSteady }: { goal: MapGoal; isSteady: boolean }) {
  const { cell, route, isAttack, isUnderWay, label } = goal;
  const color = isAttack ? RED : GOLD;
  const [today, later] = useMemo(
    () => (route ? [route.path.slice(0, route.today + 1), route.path.slice(route.today)] : [[], []]),
    [route],
  );
  const beside = useMemo(() => {
    const spot = cellSpot(cell);
    const start = route ? cellSpot(route.path[0]!) : spot;
    return spot.clone().add(new Vector3(0, 0.02, start.z > spot.z ? -LABEL_GAP : LABEL_GAP));
  }, [cell, route]);
  return (
    <>
      {today.length > 1 && <RouteLine cells={today} color={color} opacity={0.95} />}
      {later.length > 1 && (
        <RouteLine cells={later} color={isUnderWay ? GOLD : PALE} opacity={isUnderWay ? 0.9 : 0.55} />
      )}
      {nightsOf(goal).map((stop) => (
        <CellRing key={stop} cell={stop} color={GOLD} size={NIGHT_SIZE} isSteady />
      ))}
      <CellRing cell={cell} color={color} isSteady={isSteady} />
      {label && (
        <MapLabel
          position={beside}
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
  const { reach, prey, goal, trips } = world;
  return (
    <>
      {reach.size > 0 && <SeaReach reach={reach} />}
      {prey
        .filter((cell) => cell !== goal?.cell)
        .map((cell) => (
          <CellRing key={cell} cell={cell} color={RED} isSteady={reducedMotion} />
        ))}
      {trips.map((trip) => (
        <GoalMark key={trip.id} goal={trip} isSteady={reducedMotion} />
      ))}
      {goal && <GoalMark goal={goal} isSteady={reducedMotion} />}
    </>
  );
}
