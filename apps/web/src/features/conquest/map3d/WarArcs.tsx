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
const MARCH_SECONDS = 2.6;
const MARCH_LIFT = 0.03;
const MARCH_SCALE = 1.8;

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
  mid.y = Math.max(start.y, end.y) + 0.2 + start.distanceTo(end) * 0.2;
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
  const marcher = useRef<Group>(null);
  const progress = useRef(0);
  const march = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const color = ARROW_COLORS[arrow.kind];

  useLayoutEffect(() => {
    progress.current = reducedMotion ? 1 : 0;
    invalidate();
  }, [geometry, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    if (marcher.current && progress.current >= 1) {
      march.current = (march.current + delta / MARCH_SECONDS) % 1;
      curve.getPoint(march.current, marcher.current.position);
      marcher.current.position.y += MARCH_LIFT;
      marcher.current.visible = true;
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
      {!reducedMotion && (
        <group ref={marcher} visible={false} scale={MARCH_SCALE}>
          {models ? (
            <mesh geometry={models.geometry.soldier} material={models.material} scale={1.4} />
          ) : (
            <mesh position={[0, 0.05, 0]}>
              <capsuleGeometry args={[0.035, 0.06, 2, 8]} />
              <meshStandardMaterial color="#5b6472" roughness={0.6} />
            </mesh>
          )}
          <mesh position={[0.05, 0.16, 0]}>
            <planeGeometry args={[0.09, 0.055]} />
            <meshBasicMaterial color={color} side={2} toneMapped={false} />
          </mesh>
          <mesh position={[0.005, 0.12, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.15, 4]} />
            <meshStandardMaterial color="#d9c9a0" />
          </mesh>
        </group>
      )}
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
