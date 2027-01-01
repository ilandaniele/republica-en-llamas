import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  AdditiveBlending,
  IcosahedronGeometry,
  MathUtils,
  MeshBasicMaterial,
  RingGeometry,
  Vector3,
} from 'three';
import type { Group, Mesh } from 'three';
import type { WorldScene } from '@republica/game-engine';
import type { MapWorld } from '../../world/mapWorld.js';
import { Model } from '../Model.js';
import type { MapModels } from '../models.js';
import { useDisposable } from '../resources.js';
import { ablaze } from '../graphics/ablaze.js';
import { cellSpot } from './cells.js';
import { marchSeconds } from './march.js';
import { Mushroom } from './Mushroom.js';

const FLIGHT: Record<Exclude<WorldScene['kind'], 'nuke'>, number> = {
  clash: 0,
  blast: 0,
  shot: 0.55,
  swarm: 1.1,
};
type Blow = WorldScene & { kind: keyof typeof FLIGHT };
const BURST_SECONDS = 1.5;
/** Seconds between the blows of one turn, so that each can be seen. */
const STAGGER = 0.35;
const PUFFS = 9;
const REACH = 0.34;

const spread = Array.from({ length: PUFFS }, (_, index) => {
  const angle = index * 2.4;
  const rise = 0.35 + ((index * 0.618) % 1) * 0.75;
  return new Vector3(
    Math.cos(angle) * (0.35 + (index % 3) * 0.2),
    rise,
    Math.sin(angle) * (0.35 + (index % 3) * 0.2),
  );
});

const fade = (material: MeshBasicMaterial, opacity: number) => {
  material.opacity = Math.max(0, opacity);
};

function useBurstParts() {
  const puff = useDisposable(useMemo(() => new IcosahedronGeometry(0.075, 2), []));
  const band = useDisposable(useMemo(() => new RingGeometry(0.82, 1, 48).rotateX(-Math.PI / 2), []));
  const smoke = useDisposable(
    useMemo(() => new MeshBasicMaterial({ color: '#4a4440', transparent: true, depthWrite: false }), []),
  );
  const flash = useDisposable(
    useMemo(
      () =>
        new MeshBasicMaterial({
          color: ablaze('#ffb347'),
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      [],
    ),
  );
  return { puff, band, smoke, flash };
}

/** One blow: whatever flies from the attacker, then fire, dust and a ring on the ground. */
function Burst({
  scene,
  delay,
  isWaiting,
  models,
}: {
  scene: Blow;
  delay: number;
  isWaiting: boolean;
  models: MapModels;
}) {
  const { puff, band, smoke, flash } = useBurstParts();
  const [from, at] = useMemo(() => [cellSpot(scene.from), cellSpot(scene.at)], [scene]);
  const age = useRef(-delay);
  const root = useRef<Group>(null);
  const missile = useRef<Group>(null);
  const cloud = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const shock = useRef<Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const [isOver, setIsOver] = useState(false);
  const flight = FLIGHT[scene.kind];

  useEffect(() => invalidate(), [isWaiting, invalidate]);
  useFrame((_, delta) => {
    if (isOver || isWaiting || !root.current) return;
    age.current += Math.min(delta, 1 / 20);
    const flown = flight ? age.current / flight : 1;
    const isFlying = age.current >= 0 && flown < 1;
    if (missile.current) {
      missile.current.visible = isFlying;
      if (isFlying) {
        missile.current.position.lerpVectors(from, at, flown);
        missile.current.position.y += 0.12 + Math.sin(flown * Math.PI) * from.distanceTo(at) * 0.3;
        missile.current.rotation.y = Math.atan2(at.x - from.x, at.z - from.z);
      }
    }
    const t = (age.current - flight) / BURST_SECONDS;
    root.current.visible = t >= 0;
    if (t >= 0) {
      const grown = 1 - (1 - Math.min(1, t)) ** 3;
      core.current!.scale.setScalar(0.4 + grown * 2.1);
      shock.current!.scale.setScalar(0.04 + grown * REACH);
      fade(flash, 1 - t * 2.4);
      fade(smoke, 0.75 * (1 - MathUtils.smoothstep(t, 0.35, 1)));
      cloud.current!.children.forEach((child, index) => {
        child.position.copy(spread[index]!).multiplyScalar(grown * REACH);
        child.scale.setScalar(0.4 + grown * (1 + (index % 3) * 0.35));
      });
    }
    if (t >= 1) setIsOver(true);
    invalidate();
  });

  if (isOver) return null;
  return (
    <>
      {flight > 0 && (
        <group ref={missile} visible={false} scale={1.4}>
          {scene.kind === 'swarm' ? (
            <Model name="swarm" models={models} />
          ) : (
            <mesh geometry={puff} material={flash} scale={0.32} raycast={() => null} />
          )}
        </group>
      )}
      <group ref={root} position={at} visible={false}>
        <mesh ref={core} geometry={puff} material={flash} position={[0, 0.05, 0]} raycast={() => null} />
        <mesh ref={shock} geometry={band} material={flash} position={[0, 0.02, 0]} raycast={() => null} />
        <group ref={cloud}>
          {spread.map((_, index) => (
            <mesh key={index} geometry={puff} material={smoke} raycast={() => null} />
          ))}
        </group>
      </group>
    </>
  );
}

/** Plays each blow of the last order or turn once: no card covers the map and whoever strikes it has arrived. */
export function Scenes({ world, models }: { world: MapWorld; models: MapModels }) {
  const { scenes, pieces, isCovered: isWaiting } = world;
  const [show, setShow] = useState({ scenes, take: 0 });
  if (show.scenes !== scenes) setShow({ scenes, take: show.take + 1 });
  if (show.take === 0) return null;
  return scenes.map((scene, index) => {
    const trail = pieces.find(({ cell }) => cell === scene.from)?.trail;
    const arrival = trail ? marchSeconds(trail.length) : 0;
    const key = `${show.take}-${index}`;
    const delay = arrival + index * STAGGER;
    if (scene.kind === 'nuke')
      return <Mushroom key={key} cell={scene.at} delay={delay} isWaiting={isWaiting} />;
    return <Burst key={key} scene={scene as Blow} delay={delay} isWaiting={isWaiting} models={models} />;
  });
}
