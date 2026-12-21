import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { landmarkSpots } from './campaign.js';
import { useMapModels } from './models.js';

const LANDMARK_SCALE = 1.7;
/** Hub of the windmill wheel in the tower model's space (glTF axes). */
const ROTOR_HUB = [0, 0.208, 0.012] as const;
const ROTOR_SPEED = 1.6;

/** Pampas windmills with turning wheels and oil pumpjacks from Blender; nothing until they load. */
export function Landmarks({ reducedMotion }: { reducedMotion: boolean }) {
  const models = useMapModels();
  const spots = useMemo(() => landmarkSpots(), []);
  const rotors = useRef<(Mesh | null)[]>([]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    for (const rotor of rotors.current) if (rotor) rotor.rotation.z -= delta * ROTOR_SPEED;
  });

  if (!models) return null;
  return (
    <group raycast={() => null}>
      {spots.map(({ model, position, turn }, index) => (
        <group key={index} position={position} rotation={[0, turn, 0]} scale={LANDMARK_SCALE}>
          <mesh geometry={models.geometry[model]} material={models.material} raycast={() => null} />
          {model === 'windmill' && (
            <mesh
              ref={(rotor) => void (rotors.current[index] = rotor)}
              geometry={models.geometry.windmill_rotor}
              material={models.material}
              position={ROTOR_HUB}
              rotation={[0, 0, index]}
              raycast={() => null}
            />
          )}
        </group>
      ))}
    </group>
  );
}
