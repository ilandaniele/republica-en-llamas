import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, IcosahedronGeometry, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from 'three';
import type { Group, Mesh } from 'three';
import { ablaze } from './graphics/ablaze.js';
import { cityAnchor } from './campaign.js';
import { groundAt } from './ground.js';
import { Instances } from './Instances.js';
import type { Standing } from './placement.js';
import { useMapModels } from './models.js';
import { useDisposable } from './resources.js';
import { ZoomGroup } from './ZoomGroup.js';

const DUST_PUFFS = 6;
const DUST_RADIUS = 0.24;
const DUST_SPIN = 0.5;
const FLASH_SPEED = 7;
const SWORDS_HEIGHT = 0.55;
/** Battles are fought on the defender's side of the border, halfway to the attacker. */
const FRONT = 0.5;
const BATTLE_SCALE = 1.2;
const TANKS: readonly Standing[] = [
  { at: [0.1, -0.05], turn: 0.8, scale: 1 },
  { at: [-0.1, 0.06], turn: 3.7, scale: 1 },
];

/** A recent battle: dust swirling over the field, gun flashes and crossed swords above it. */
export function Battlefield({
  from,
  to,
  won,
  reducedMotion,
}: {
  from: string;
  to: string;
  won: boolean;
  reducedMotion: boolean;
}) {
  const models = useMapModels();
  const dust = useRef<Group>(null);
  const flash = useRef<Mesh<IcosahedronGeometry, MeshBasicMaterial>>(null);
  const base = useMemo(() => {
    const { x, z } = cityAnchor(to).lerp(cityAnchor(from), FRONT);
    return new Vector3(x, groundAt(x, z).y, z);
  }, [from, to]);
  const puff = useDisposable(useMemo(() => new IcosahedronGeometry(0.11, 1), []));
  const blade = useDisposable(useMemo(() => new BoxGeometry(0.03, 0.34, 0.015), []));
  const dustMaterial = useDisposable(
    useMemo(
      () => new MeshBasicMaterial({ color: '#8a7d6b', transparent: true, opacity: 0.65, depthWrite: false }),
      [],
    ),
  );
  const flashMaterial = useDisposable(
    useMemo(
      () =>
        new MeshBasicMaterial({
          color: ablaze(won ? '#ff7b3a' : '#ffe08a'),
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        }),
      [won],
    ),
  );
  const steel = useDisposable(
    useMemo(() => new MeshStandardMaterial({ color: '#d7dbe0', metalness: 0.7, roughness: 0.3 }), []),
  );

  useFrame(({ clock }, delta) => {
    if (reducedMotion || !dust.current || !flash.current) return;
    dust.current.rotation.y += delta * DUST_SPIN;
    const beat = Math.max(0, Math.sin(clock.elapsedTime * FLASH_SPEED));
    flash.current.scale.setScalar(0.4 + beat);
    flash.current.material.opacity = 0.2 + beat * 0.7;
  });

  return (
    <ZoomGroup position={base} base={BATTLE_SCALE} max={1}>
      <group ref={dust}>
        {Array.from({ length: DUST_PUFFS }, (_, index) => {
          const angle = (index / DUST_PUFFS) * Math.PI * 2;
          return (
            <mesh
              key={index}
              geometry={puff}
              material={dustMaterial}
              position={[
                Math.cos(angle) * DUST_RADIUS,
                0.06 + (index % 2) * 0.05,
                Math.sin(angle) * DUST_RADIUS,
              ]}
              scale={1 + (index % 3) * 0.3}
              raycast={() => null}
            />
          );
        })}
      </group>
      {models && <Instances name="tank" models={models} origin={base} copies={TANKS} />}
      <mesh
        ref={flash}
        geometry={puff}
        material={flashMaterial}
        position={[0, 0.1, 0]}
        raycast={() => null}
      />
      <group position={[0, SWORDS_HEIGHT, 0]}>
        <mesh geometry={blade} material={steel} rotation={[0, 0, Math.PI / 4]} raycast={() => null} />
        <mesh geometry={blade} material={steel} rotation={[0, 0, -Math.PI / 4]} raycast={() => null} />
      </group>
    </ZoomGroup>
  );
}
