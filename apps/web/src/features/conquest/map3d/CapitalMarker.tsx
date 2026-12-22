import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { Vector3 } from 'three';
import { useMapModels } from './models.js';
import { PlaceLabel } from './PlaceLabel.js';
import { CITY_NAME_DROP, NATIONAL_CAPITAL_RANK } from './placeRanks.js';
import { ZoomGroup } from './ZoomGroup.js';
import { BUILDING_FACTOR } from './zoomScale.js';

const STONE = '#f1ead8';
const PLINTH = '#1b2e47';
const LEADER = '#9fb3c8';
const SHAFT_HEIGHT = 0.3;
const SHAFT_WIDTH = 0.022;
const CALLOUT_RADIUS = 0.19;
/** Casa Rosada toward the river and the Congreso inland, either side of the Obelisco. */
const MONUMENTS = [
  { model: 'casa_rosada', offset: [0.11, 0, -0.03], turn: 0 },
  { model: 'congreso', offset: [-0.12, 0, 0.02], turn: 0 },
] as const;
const MONUMENT_SCALE = 0.7;
const LABEL_OFFSET = new Vector3(0, -0.02, 0.14);

/** The Obelisco fits inside the tiny CABA block; its army stands on an offshore callout tied back by a leader line. */
export function CapitalMarker({ base, callout }: { base: Vector3; callout: Vector3 | null }) {
  const models = useMapModels();
  const leader = useMemo(() => {
    if (!callout) return null;
    const edge = callout.clone().lerp(base, CALLOUT_RADIUS / callout.distanceTo(base));
    edge.y = callout.y;
    return [base.clone().setY(base.y + 0.004), edge];
  }, [base, callout]);

  return (
    <>
      {models ? (
        <>
          <ZoomGroup position={base} base={0.75} max={BUILDING_FACTOR}>
            <mesh geometry={models.geometry.obelisk} material={models.material} />
          </ZoomGroup>
          {MONUMENTS.map(({ model, offset, turn }) => (
            <ZoomGroup
              key={model}
              position={base.clone().add(new Vector3(...offset).multiplyScalar(0.6))}
              rotation={[0, turn, 0]}
              base={MONUMENT_SCALE}
              max={BUILDING_FACTOR}
            >
              <mesh geometry={models.geometry[model]} material={models.material} />
            </ZoomGroup>
          ))}
        </>
      ) : (
        <group position={base}>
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
