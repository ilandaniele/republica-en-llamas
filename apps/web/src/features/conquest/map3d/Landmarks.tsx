import { useMemo } from 'react';
import { landmarkSpots } from './campaign.js';
import { useMapModels } from './models.js';

const LANDMARK_SCALE = 1.7;

/** Pampas windmills and oil pumpjacks from Blender; nothing until the models load. */
export function Landmarks() {
  const models = useMapModels();
  const spots = useMemo(() => landmarkSpots(), []);
  if (!models) return null;
  return (
    <group raycast={() => null}>
      {spots.map(({ model, position, turn }, index) => (
        <mesh
          key={index}
          geometry={models.geometry[model]}
          material={models.material}
          position={position}
          rotation={[0, turn, 0]}
          scale={LANDMARK_SCALE}
          raycast={() => null}
        />
      ))}
    </group>
  );
}
