import { useMemo } from 'react';
import { landmarkSpots } from './campaign.js';
import { useMapModels } from './models.js';
import { Rotor } from './Rotor.js';
import { LANDMARK_SCALE, ROTORS } from './sceneSites.js';
import { BUILDING_FACTOR } from './zoomScale.js';

/** The turning blades of windmills and wind turbines, whose towers stand among the buildings. */
export function Landmarks({ reducedMotion }: { reducedMotion: boolean }) {
  const models = useMapModels();
  const spots = useMemo(() => landmarkSpots(), []);

  if (!models) return null;
  return (
    <>
      {spots.map(({ model, position, turn }, index) => {
        const part = ROTORS[model];
        return (
          part && (
            <Rotor
              key={index}
              part={part}
              models={models}
              position={position}
              turn={turn}
              scale={LANDMARK_SCALE}
              maxFactor={BUILDING_FACTOR}
              phase={index}
              reducedMotion={reducedMotion}
            />
          )
        );
      })}
    </>
  );
}
