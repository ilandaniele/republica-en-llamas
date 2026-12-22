import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { QuadraticBezierCurve3, Quaternion, TubeGeometry, Vector3 } from 'three';
import type { Group, Mesh } from 'three';
import { ARROW_COLORS } from '../map/mapIds.js';
import type { WarArrow } from '../map/warMarks.js';
import { SELECTED_LIFT, anchor3d } from './geometry.js';
import { useMapModels } from './models.js';
import { useDisposable } from './resources.js';

const SEGMENTS = 32;
const RADIAL = 6;
const DRAW_SECONDS = 0.45;
const ENDPOINT_INSET = 0.14;
const UP = new Vector3(0, 1, 0);
const MARCH_SECONDS = 6;
const MARCH_LIFT = 0.01;
const MARCH_SCALE = 1.2;
/** The column: a vehicle in front, then soldiers, each this far behind along the route (0–1). */
const COLUMN_GAP = 0.045;
const COLUMN = ['vehicle', 'soldier', 'soldier', 'soldier'] as const;
/** Routes bend sideways like a road instead of flying over the provinces. */
const BEND = 0.18;
const ARC_HEIGHT = 0.08;
const ahead = new Vector3();

interface ArcProps {
  arrow: WarArrow;
  fromHeight: number;
  toHeight: number;
  reducedMotion: boolean;
}

function arcPath(fromId: string, toId: string, fromHeight: number, toHeight: number) {
  const from = anchor3d(fromId, fromHeight);
  const to = anchor3d(toId, toHeight);
  const start = from.clone().lerp(to, ENDPOINT_INSET);
  const end = from.clone().lerp(to, 1 - ENDPOINT_INSET);
  const mid = start.clone().lerp(end, 0.5);
  const side = new Vector3(end.z - start.z, 0, start.x - end.x).normalize();
  mid.addScaledVector(side, start.distanceTo(end) * BEND);
  mid.y = Math.max(start.y, end.y) + ARC_HEIGHT;
  const curve = new QuadraticBezierCurve3(start, mid, end);
  const head = new Quaternion().setFromUnitVectors(UP, curve.getTangent(1));
  return { curve, tip: curve.getPoint(1), head };
}

/** An arc that draws itself from origin to target once, then holds still so the frameloop can rest. */
function Arc({ arrow, fromHeight, toHeight, reducedMotion }: ArcProps) {
  const { curve, tip, head } = useMemo(
    () => arcPath(arrow.from, arrow.to, fromHeight, toHeight),
    [arrow.from, arrow.to, fromHeight, toHeight],
  );
  const geometry = useDisposable(useMemo(() => new TubeGeometry(curve, SEGMENTS, 0.022, RADIAL), [curve]));
  const headRef = useRef<Mesh>(null);
  const models = useMapModels();
  const marchers = useRef<(Group | null)[]>([]);
  const progress = useRef(0);
  const march = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const color = ARROW_COLORS[arrow.kind];

  useLayoutEffect(() => {
    progress.current = reducedMotion ? 1 : 0;
    invalidate();
  }, [geometry, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    if (progress.current >= 1 && marchers.current.length) {
      march.current = (march.current + delta / MARCH_SECONDS) % 1;
      marchers.current.forEach((unit, index) => {
        if (!unit) return;
        const t = march.current - index * COLUMN_GAP;
        unit.visible = t > 0;
        if (t <= 0) return;
        curve.getPoint(t, unit.position);
        curve.getPoint(Math.min(1, t + 0.01), ahead);
        ahead.y = unit.position.y;
        unit.lookAt(ahead);
        unit.position.y += MARCH_LIFT + (index > 0 ? Math.abs(Math.sin(t * 90)) * 0.008 : 0);
      });
      invalidate();
    }
    if (progress.current >= 1 && headRef.current!.visible) return;
    progress.current = Math.min(1, progress.current + Math.min(delta, 1 / 30) / DRAW_SECONDS);
    const eased = 1 - (1 - progress.current) ** 3;
    geometry.setDrawRange(0, Math.ceil(eased * SEGMENTS) * RADIAL * 6);
    headRef.current!.visible = progress.current >= 1;
    invalidate();
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={arrow.kind === 'move' ? 0.85 : 1}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={headRef} position={tip} quaternion={head} visible={false}>
        <coneGeometry args={[0.065, 0.17, 8]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {!reducedMotion &&
        models &&
        COLUMN.map((unit, index) => (
          <group
            key={index}
            ref={(group) => void (marchers.current[index] = group)}
            visible={false}
            scale={MARCH_SCALE}
          >
            <mesh
              geometry={
                unit === 'vehicle'
                  ? models.geometry[arrow.kind === 'move' ? 'apc' : 'tank']
                  : models.geometry.soldier
              }
              material={models.material}
              rotation={[0, Math.PI, 0]}
            />
            {index === 0 && (
              <mesh position={[0, 0.11, 0]}>
                <planeGeometry args={[0.06, 0.036]} />
                <meshBasicMaterial color={color} side={2} toneMapped={false} />
              </mesh>
            )}
          </group>
        ))}
    </group>
  );
}

export function WarArcs({
  arrows,
  heights,
  selected,
  reducedMotion,
}: {
  arrows: WarArrow[];
  heights: Record<string, number>;
  selected: string | null;
  reducedMotion: boolean;
}) {
  const heightOf = (id: string) => heights[id]! + (id === selected ? SELECTED_LIFT : 0);
  return (
    <>
      {arrows.map((arrow) => (
        <Arc
          key={`${arrow.key}-${arrow.from}`}
          arrow={arrow}
          fromHeight={heightOf(arrow.from)}
          toHeight={heightOf(arrow.to)}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}
