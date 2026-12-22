import { useMemo } from 'react';
import { landmarkSpots } from './campaign.js';
import { Crowd } from './Crowd.js';
import { useMapModels } from './models.js';
import { Rotor } from './Rotor.js';
import { LANDMARK_SCALE, ROTORS, landmarkSites } from './sceneSites.js';
import { BUILDING_FACTOR } from './zoomScale.js';

/** Landmarks are few and tell a region's trade, so they keep their shape on every view but the widest. */
const LANDMARK_NEAR = 40;

/** Windmills and wind turbines with turning rotors, pumpjacks, silos, vineyards and dams. */
export function Landmarks({ reducedMotion }: { reducedMotion: boolean }) {
  const models = useMapModels();
  const spots = useMemo(() => landmarkSpots(), []);
  const sites = useMemo(() => landmarkSites(), []);

  if (!models) return null;
  return (
    <>
      <Crowd sites={sites} nearDistance={LANDMARK_NEAR} />
      {spots.map(({ model, position, turn }, index) => {
        const part = ROTORS[model];
        return (
          part && (
            <Rotor
              key={index}
              part={part}
              models={models}
              position={position}
              province={sites[index]!.province ?? null}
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
