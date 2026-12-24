import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ConeGeometry, MeshBasicMaterial, MeshStandardMaterial, RingGeometry } from 'three';
import type { Group, Mesh } from 'three';
import type { ConquestForce } from '@republica/game-engine';
import { useDisposable } from '../resources.js';

const SIDE_COLORS: Record<ConquestForce | 'hero', string> = {
  state: '#8cbce6',
  rebels: '#ff6b57',
  foreign: '#d9d6cc',
  resistance: '#f7b733',
  hero: '#ffd15c',
};
const RING = { inner: 0.066, outer: 0.073, picked: 1.22, lift: 0.004 } as const;
const MARK = { height: 0.175, bob: 0.008 } as const;

/** Thin ring on the ground in the colour of a side; it breathes while the piece is picked. */
export function SideRing({
  side,
  isPicked,
  reducedMotion,
}: {
  side: ConquestForce | 'hero';
  isPicked: boolean;
  reducedMotion: boolean;
}) {
  const ring = useRef<Mesh>(null);
  const color = isPicked ? SIDE_COLORS.hero : SIDE_COLORS[side];
  const geometry = useDisposable(
    useMemo(
      () => new RingGeometry(isPicked ? RING.inner * 0.94 : RING.inner, RING.outer, 48).rotateX(-Math.PI / 2),
      [isPicked],
    ),
  );
  const ink = useDisposable(
    useMemo(
      () =>
        new MeshBasicMaterial({
          color,
          transparent: true,
          opacity: isPicked ? 1 : 0.75,
          depthWrite: false,
          toneMapped: false,
          polygonOffset: true,
          polygonOffsetFactor: -6,
          polygonOffsetUnits: -6,
        }),
      [color, isPicked],
    ),
  );
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const breath = isPicked && !reducedMotion ? Math.sin(clock.elapsedTime * 3.4) * 0.05 : 0;
    ring.current.scale.setScalar((isPicked ? RING.picked : 1) + breath);
  });
  return (
    <mesh ref={ring} geometry={geometry} material={ink} position={[0, RING.lift, 0]} raycast={() => null} />
  );
}

/** A small golden pointer over the player's head: always know where you are. */
export function HeroMark({ reducedMotion }: { reducedMotion: boolean }) {
  const mark = useRef<Group>(null);
  const cone = useDisposable(useMemo(() => new ConeGeometry(0.014, 0.026, 4).rotateX(Math.PI), []));
  const gold = useDisposable(
    useMemo(
      () =>
        new MeshStandardMaterial({
          color: '#ffc845',
          emissive: '#c98a12',
          emissiveIntensity: 0.6,
          roughness: 0.4,
        }),
      [],
    ),
  );
  useFrame(({ clock }) => {
    if (!mark.current) return;
    const { elapsedTime } = clock;
    mark.current.position.y = MARK.height + (reducedMotion ? 0 : Math.sin(elapsedTime * 2.6) * MARK.bob);
    if (!reducedMotion) mark.current.rotation.y = elapsedTime * 1.1;
  });
  return (
    <group ref={mark} position={[0, MARK.height, 0]}>
      <mesh geometry={cone} material={gold} raycast={() => null} />
    </group>
  );
}
