import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { landmarkSpots } from './campaign.js';
import { useMapModels } from './models.js';
import { ZoomGroup } from './ZoomGroup.js';
import { BUILDING_FACTOR } from './zoomScale.js';

const LANDMARK_SCALE = 0.9;
/** Spinning parts: which rotor model each tower carries and where its hub sits (glTF axes). */
const ROTORS = {
  windmill: { model: 'windmill_rotor', hub: [0, 0.208, 0.012], speed: 1.6 },
  wind_turbine: { model: 'wind_rotor', hub: [0, 0.264, 0.012], speed: 0.9 },
} as const;

/** Windmills and wind turbines with turning rotors, pumpjacks and grain silos; nothing until loaded. */
export function Landmarks({ reducedMotion }: { reducedMotion: boolean }) {
  const models = useMapModels();
  const spots = useMemo(() => landmarkSpots(), []);
  const rotors = useRef<(Mesh | null)[]>([]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    for (const rotor of rotors.current)
      if (rotor) rotor.rotation.z -= delta * (rotor.userData.speed as number);
  });

  if (!models) return null;
  return (
    <group raycast={() => null}>
      {spots.map(({ model, position, turn }, index) => (
        <ZoomGroup
          key={index}
          position={position}
          rotation={[0, turn, 0]}
          base={LANDMARK_SCALE}
          max={BUILDING_FACTOR}
        >
          <mesh geometry={models.geometry[model]} material={models.material} raycast={() => null} />
          {model in ROTORS && (
            <mesh
              ref={(rotor) => void (rotors.current[index] = rotor)}
              geometry={models.geometry[ROTORS[model as keyof typeof ROTORS].model]}
              material={models.material}
              position={ROTORS[model as keyof typeof ROTORS].hub}
              rotation={[0, 0, index]}
              userData={{ speed: ROTORS[model as keyof typeof ROTORS].speed }}
              raycast={() => null}
            />
          )}
        </ZoomGroup>
      ))}
    </group>
  );
}
