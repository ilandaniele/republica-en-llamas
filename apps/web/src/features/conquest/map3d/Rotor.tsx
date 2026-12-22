import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh, Vector3 } from 'three';
import type { MapModels } from './models.js';
import { provinceLift } from './provinceLift.js';
import type { RotorPart } from './sceneSites.js';
import { zoomFactor } from './zoomScale.js';

/** The spinning part of a windmill or a wind turbine, on top of the tower that a crowd draws. */
export function Rotor({
  part: { model, hub, speed },
  models,
  position,
  province,
  turn,
  scale,
  maxFactor,
  phase,
  reducedMotion,
}: {
  part: RotorPart;
  models: MapModels;
  position: Vector3;
  province: string | null;
  turn: number;
  scale: number;
  maxFactor: number;
  /** Starting angle, so no two rotors turn alike. */
  phase: number;
  reducedMotion: boolean;
}) {
  const tower = useRef<Group>(null);
  const blades = useRef<Mesh>(null);
  useFrame(({ camera }, delta) => {
    const { x, y, z } = position;
    tower.current!.position.set(x, y + provinceLift(province), z);
    const distance = camera.position.distanceTo(tower.current!.position);
    tower.current!.scale.setScalar(scale * zoomFactor(distance, maxFactor));
    if (!reducedMotion) blades.current!.rotation.z -= delta * speed;
  });
  return (
    <group ref={tower} rotation={[0, turn, 0]}>
      <mesh
        ref={blades}
        geometry={models.light[model]}
        material={models.material}
        position={hub}
        rotation={[0, 0, phase]}
        raycast={() => null}
      />
    </group>
  );
}
