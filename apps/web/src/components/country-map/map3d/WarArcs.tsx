import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { DoubleSide, Quaternion, Vector3 } from 'three';
import type { Group, Mesh } from 'three';
import { ARROW_COLORS } from '../map/mapIds.js';
import type { WarArrow } from '../map/warMarks.js';
import { COLUMNS } from './garrison.js';
import { ROUTE_SEGMENTS, marchRoute, routeRibbon } from './marchRoute.js';
import { Model } from './Model.js';
import { useMapModels } from './models.js';
import { useDisposable } from './resources.js';
import { zoomFactor } from './zoomScale.js';

const DRAW_SECONDS = 0.45;
const UP = new Vector3(0, 1, 0);
const MARCH_SECONDS = 6;
const MARCH_SCALE = 1.35;
/** How far behind the one in front each part of the column goes along the route (0–1). */
const COLUMN_GAP = 0.045;
const ahead = new Vector3();
const leaning = new Quaternion();

interface ArcProps {
  arrow: WarArrow;
  /** The raised province, if any: routes climb on it. */
  selected: string | null;
  reducedMotion: boolean;
}

/** A route that draws itself from origin to target once, then holds still so the frameloop can rest. */
function Arc({ arrow, selected, reducedMotion }: ArcProps) {
  const route = useMemo(() => marchRoute(arrow.from, arrow.to, selected), [arrow.from, arrow.to, selected]);
  const geometry = useDisposable(useMemo(() => routeRibbon(route), [route]));
  const { tip, head } = useMemo(() => {
    const end = route.at(1).point;
    const forward = end.clone().sub(route.at(0.97).point).normalize();
    return { tip: end, head: new Quaternion().setFromUnitVectors(UP, forward) };
  }, [route]);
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

  useFrame(({ camera }, delta) => {
    if (progress.current >= 1 && marchers.current.length) {
      march.current = (march.current + delta / MARCH_SECONDS) % 1;
      marchers.current.forEach((unit, index) => {
        if (!unit) return;
        const t = march.current - index * COLUMN_GAP;
        unit.visible = t > 0;
        if (t <= 0) return;
        const { point, normal } = route.at(t);
        ahead.copy(route.at(Math.min(1, t + 0.01)).point).setY(point.y);
        unit.position.copy(point);
        unit.scale.setScalar(MARCH_SCALE * zoomFactor(camera.position.distanceTo(point), 1));
        unit.lookAt(ahead);
        unit.quaternion.premultiply(leaning.setFromUnitVectors(UP, normal));
      });
      invalidate();
    }
    if (progress.current >= 1 && headRef.current!.visible) return;
    progress.current = Math.min(1, progress.current + Math.min(delta, 1 / 30) / DRAW_SECONDS);
    const eased = 1 - (1 - progress.current) ** 3;
    geometry.setDrawRange(0, Math.ceil(eased * ROUTE_SEGMENTS) * 6);
    headRef.current!.visible = progress.current >= 1;
    invalidate();
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color={color}
          side={DoubleSide}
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
        COLUMNS[arrow.unit ?? 'army'].map((model, index) => (
          <group key={index} ref={(group) => void (marchers.current[index] = group)} visible={false}>
            <Model name={model} models={models} />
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
  selected,
  reducedMotion,
}: {
  arrows: WarArrow[];
  selected: string | null;
  reducedMotion: boolean;
}) {
  return (
    <>
      {arrows.map((arrow) => (
        <Arc
          key={`${arrow.key}-${arrow.from}`}
          arrow={arrow}
          selected={selected}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}
