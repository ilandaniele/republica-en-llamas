import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { landmarkSpots } from './campaign.js';
import { Crowd } from './Crowd.js';
import type { CrowdSite } from './crowdPlan.js';
import { useMapModels } from './models.js';
import { placed } from './placement.js';
import { ZoomGroup } from './ZoomGroup.js';
import { BUILDING_FACTOR } from './zoomScale.js';

const LANDMARK_SCALE = 0.9;
/** Spinning parts: which rotor model each tower carries and where its hub sits (glTF axes). */
const ROTORS = {
  windmill: { model: 'windmill_rotor', hub: [0, 0.208, 0.012], speed: 1.6 },
  wind_turbine: { model: 'wind_rotor', hub: [0, 0.264, 0.012], speed: 0.9 },
} as const;

/** Landmarks are few and tell a region's trade, so they keep their shape on every view but the widest. */
const LANDMARK_NEAR = 40;

type LandmarkSpot = ReturnType<typeof landmarkSpots>[number];
type RotorSpot = LandmarkSpot & { model: keyof typeof ROTORS };
const hasRotor = (spot: LandmarkSpot): spot is RotorSpot => spot.model in ROTORS;

const landmarkSite = ({ model, position, turn }: LandmarkSpot): CrowdSite => ({
  position,
  zoom: true,
  props: [{ model, matrix: placed([0, 0, 0], turn, LANDMARK_SCALE) }],
});

/** Windmills and wind turbines with turning rotors, pumpjacks, silos, vineyards and dams. */
export function Landmarks({ reducedMotion }: { reducedMotion: boolean }) {
  const models = useMapModels();
  const spots = useMemo(() => landmarkSpots(), []);
  const sites = useMemo(() => spots.map(landmarkSite), [spots]);
  const rotors = useRef<(Mesh | null)[]>([]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    for (const rotor of rotors.current)
      if (rotor) rotor.rotation.z -= delta * (rotor.userData.speed as number);
  });

  if (!models) return null;
  return (
    <group raycast={() => null}>
      <Crowd sites={sites} nearDistance={LANDMARK_NEAR} />
      {spots.filter(hasRotor).map(({ model, position, turn }, index) => {
        const { model: rotor, hub, speed } = ROTORS[model];
        return (
          <ZoomGroup
            key={index}
            position={position}
            rotation={[0, turn, 0]}
            base={LANDMARK_SCALE}
            max={BUILDING_FACTOR}
          >
            <mesh
              ref={(mesh) => void (rotors.current[index] = mesh)}
              geometry={models.light[rotor]}
              material={models.material}
              position={hub}
              rotation={[0, 0, index]}
              userData={{ speed }}
              raycast={() => null}
            />
          </ZoomGroup>
        );
      })}
    </group>
  );
}
