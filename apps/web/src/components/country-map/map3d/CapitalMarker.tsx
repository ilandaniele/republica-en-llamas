import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { Vector3 } from 'three';
import { CAPITAL } from '@republica/game-engine';
import { Model } from './Model.js';
import { useMapModels } from './models.js';
import { PlaceLabel } from './PlaceLabel.js';
import { CITY_NAME_DROP, NATIONAL_CAPITAL_RANK } from './placeRanks.js';
import { monumentSpots, townBase } from './townPlan.js';
import { ZoomGroup } from './ZoomGroup.js';
import { BUILDING_FACTOR } from './zoomScale.js';

const STONE = '#f1ead8';
const PLINTH = '#1b2e47';
const LEADER = '#9fb3c8';
const SHAFT_HEIGHT = 0.3;
const SHAFT_WIDTH = 0.022;
const CALLOUT_RADIUS = 0.19;
const LABEL_OFFSET = new Vector3(0, -0.02, 0.14);

/** The monuments of Buenos Aires; its army stands on an offshore callout tied back by a leader line. */
export function CapitalMarker({ base, callout }: { base: Vector3; callout: Vector3 | null }) {
  const models = useMapModels();
  const city = useMemo(() => townBase(CAPITAL), []);
  const monuments = useMemo(() => monumentSpots(), []);
  const leader = useMemo(() => {
    if (!callout) return null;
    const edge = callout.clone().lerp(base, CALLOUT_RADIUS / callout.distanceTo(base));
    edge.y = callout.y;
    return [base.clone().setY(base.y + 0.004), edge];
  }, [base, callout]);

  return (
    <>
      {models ? (
        <ZoomGroup position={city} base={1} max={BUILDING_FACTOR}>
          {monuments.map(({ model, matrix }) => (
            <Model key={model} name={model} models={models} matrix={matrix} matrixAutoUpdate={false} />
          ))}
        </ZoomGroup>
      ) : (
        <group position={city}>
          <mesh position={[0, SHAFT_HEIGHT / 2, 0]}>
            <boxGeometry args={[SHAFT_WIDTH, SHAFT_HEIGHT, SHAFT_WIDTH]} />
            <meshStandardMaterial color={STONE} roughness={0.7} />
          </mesh>
          <mesh position={[0, SHAFT_HEIGHT + 0.014, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[SHAFT_WIDTH * 0.72, 0.028, 4]} />
            <meshStandardMaterial color={STONE} roughness={0.7} />
          </mesh>
        </group>
      )}
      <group position={base}>
        <PlaceLabel
          position={LABEL_OFFSET}
          name="Buenos Aires"
          kind="capital"
          drop={CITY_NAME_DROP}
          {...NATIONAL_CAPITAL_RANK}
        />
      </group>
      {callout && leader && (
        <>
          <Line points={leader} color={LEADER} lineWidth={1.25} transparent opacity={0.8} />
          <mesh position={[callout.x, callout.y / 2, callout.z]}>
            <cylinderGeometry args={[CALLOUT_RADIUS, CALLOUT_RADIUS, callout.y, 24]} />
            <meshStandardMaterial color={PLINTH} roughness={0.9} />
          </mesh>
        </>
      )}
    </>
  );
}
