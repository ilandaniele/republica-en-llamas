import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  DataTexture,
  IcosahedronGeometry,
  MathUtils,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  SpriteMaterial,
} from 'three';
import type { Group, Mesh, Sprite } from 'three';
import { useDisposable } from '../resources.js';
import { ablaze } from '../graphics/ablaze.js';
import { cellSpot } from './cells.js';

const FALL_SECONDS = 0.9;
const CLOUD_SECONDS = 7;
const FALL_FROM = 3.2;
const HEIGHT = 0.95;
const SHOCK_REACH = 1.5;
const HOT = new Color('#ff9a3d');
const COLD = new Color('#6b6058');
const EMBER = new Color('#ff5a1e');
const GLOW_PIXELS = 64;

/** Rolls of the cap, then the skirt round the stem, then the stem itself. */
const CAP = Array.from({ length: 17 }, (_, index) => {
  const angle = index * 2.4;
  const out = index < 5 ? 0.1 : 0.27;
  return { x: Math.cos(angle) * out, y: index < 5 ? 0.12 : (index % 3) * 0.035, z: Math.sin(angle) * out };
});
const STEM = Array.from({ length: 7 }, (_, index) => ({
  x: Math.sin(index * 2.1) * 0.02,
  y: index / 7,
  z: Math.cos(index * 1.7) * 0.02,
}));
const DUST = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2;
  return { x: Math.cos(angle), z: Math.sin(angle) };
});

/** White in the middle, nothing at the edge. */
function glowTexture(): DataTexture {
  const pixels = new Uint8Array(GLOW_PIXELS ** 2 * 4).fill(255);
  const middle = (GLOW_PIXELS - 1) / 2;
  for (let index = 0; index < GLOW_PIXELS ** 2; index++) {
    const reach = Math.hypot((index % GLOW_PIXELS) - middle, Math.floor(index / GLOW_PIXELS) - middle);
    pixels[index * 4 + 3] = 255 * Math.max(0, 1 - reach / middle) ** 1.6;
  }
  const texture = new DataTexture(pixels, GLOW_PIXELS, GLOW_PIXELS);
  texture.needsUpdate = true;
  return texture;
}

function useParts() {
  const puff = useDisposable(useMemo(() => new IcosahedronGeometry(0.14, 3), []));
  const streak = useDisposable(useMemo(() => new CylinderGeometry(0.03, 0.004, 0.9, 10), []));
  const band = useDisposable(useMemo(() => new RingGeometry(0.9, 1, 64).rotateX(-Math.PI / 2), []));
  const cloud = useDisposable(
    useMemo(() => new MeshStandardMaterial({ roughness: 1, transparent: true, emissive: EMBER }), []),
  );
  const light = useDisposable(
    useMemo(
      () =>
        new MeshBasicMaterial({
          color: ablaze('#fff1cf'),
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          blending: AdditiveBlending,
        }),
      [],
    ),
  );
  const halo = useDisposable(useMemo(() => glowTexture(), []));
  const glare = useDisposable(
    useMemo(
      () =>
        new SpriteMaterial({
          map: halo,
          color: '#fff1cf',
          transparent: true,
          depthTest: false,
          toneMapped: false,
          blending: AdditiveBlending,
        }),
      [halo],
    ),
  );
  return { puff, streak, band, cloud, light, glare };
}

const grow = (t: number) => 1 - (1 - MathUtils.clamp(t, 0, 1)) ** 3;

/** The bomb: a streak from the sky, a light that whitens everything and a cloud that keeps climbing. */
export function Mushroom({ cell, delay, isWaiting }: { cell: number; delay: number; isWaiting: boolean }) {
  const { puff, streak, band, cloud, light, glare } = useParts();
  const spot = useMemo(() => cellSpot(cell), [cell]);
  const age = useRef(-delay);
  const falling = useRef<Mesh>(null);
  const flash = useRef<Sprite>(null);
  const shock = useRef<Mesh>(null);
  const column = useRef<Group>(null);
  const cap = useRef<Group>(null);
  const dust = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const [isOver, setIsOver] = useState(false);

  useEffect(() => invalidate(), [isWaiting, invalidate]);
  useFrame((_, delta) => {
    if (isOver || isWaiting || !falling.current) return;
    age.current += Math.min(delta, 1 / 20);
    const fallen = age.current / FALL_SECONDS;
    falling.current.visible = fallen >= 0 && fallen < 1;
    falling.current.position.y = FALL_FROM * (1 - fallen) + 0.45;

    const t = (age.current - FALL_SECONDS) / CLOUD_SECONDS;
    const hasFallen = t >= 0;
    for (const { current } of [flash, shock, column, cap, dust]) current!.visible = hasFallen;
    if (hasFallen) {
      const risen = grow(t * 1.9);
      const heat = 1 - MathUtils.smoothstep(t, 0.04, 0.38);
      const light = shock.current!.material as MeshBasicMaterial;
      const cloud = (cap.current!.children[0] as Mesh).material as MeshStandardMaterial;
      light.opacity = Math.max(0, 0.9 - t * 4);
      flash.current!.material.opacity = 1 - MathUtils.smoothstep(t, 0.05, 0.4);
      flash.current!.scale.setScalar(1 + grow(t * 9) * 3.4);
      shock.current!.scale.setScalar(0.05 + grow(t * 3.4) * SHOCK_REACH);
      cloud.color.copy(COLD).lerp(HOT, heat * 0.7);
      cloud.emissiveIntensity = heat * 1.1;
      cloud.opacity = 0.96 * (1 - MathUtils.smoothstep(t, 0.72, 1));
      cap.current!.position.y = 0.08 + risen * HEIGHT;
      cap.current!.scale.setScalar(0.25 + risen * 0.95 + t * 0.25);
      cap.current!.rotation.y = t * 0.5;
      column.current!.scale.set(0.35 + risen * 0.4, 0.08 + risen * HEIGHT, 0.35 + risen * 0.4);
      dust.current!.children.forEach((child, index) => {
        const reach = 0.08 + grow(t * 2.4) * 0.42;
        child.position.set(DUST[index]!.x * reach, 0.03, DUST[index]!.z * reach);
        child.scale.set(0.9 + risen * 0.6, 0.45 + (index % 3) * 0.12, 0.9 + risen * 0.6);
      });
    }
    if (t >= 1) setIsOver(true);
    invalidate();
  });

  if (isOver) return null;
  return (
    <group position={spot}>
      <mesh ref={falling} geometry={streak} material={light} visible={false} raycast={() => null} />
      <sprite
        ref={flash}
        material={glare}
        renderOrder={-1}
        position={[0, 0.25, 0]}
        visible={false}
        raycast={() => null}
      />
      <mesh
        ref={shock}
        geometry={band}
        material={light}
        position={[0, 0.03, 0]}
        visible={false}
        raycast={() => null}
      />
      <group ref={column} visible={false}>
        {STEM.map((at, index) => (
          <mesh
            key={index}
            geometry={puff}
            material={cloud}
            position={[at.x, at.y, at.z]}
            scale={[1, 1.4, 1]}
            raycast={() => null}
          />
        ))}
      </group>
      <group ref={cap} visible={false}>
        {CAP.map((at, index) => (
          <mesh
            key={index}
            geometry={puff}
            material={cloud}
            position={[at.x, at.y, at.z]}
            scale={index < 5 ? 1.5 : 1.15}
            raycast={() => null}
          />
        ))}
      </group>
      <group ref={dust} visible={false}>
        {DUST.map((_, index) => (
          <mesh key={index} geometry={puff} material={cloud} raycast={() => null} />
        ))}
      </group>
    </group>
  );
}
