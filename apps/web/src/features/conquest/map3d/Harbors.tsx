import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, ConeGeometry, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import { harborSpots } from './campaign.js';
import { useMapModels } from './models.js';
import { ZoomGroup } from './ZoomGroup.js';
import { BUILDING_FACTOR } from './zoomScale.js';
import { useDisposable } from './resources.js';

const SHIP_SCALE = 1.3;
const CRANE_SCALE = 1;
const BOB_HEIGHT = 0.006;
const ROLL = 0.05;

/** A ship moored off each Atlantic port, gently rolling on the swell, and a crane on its quay. */
export function Harbors({ reducedMotion }: { reducedMotion: boolean }) {
  const models = useMapModels();
  const spots = useMemo(() => harborSpots(), []);
  const ships = useRef<(Group | null)[]>([]);
  const hull = useDisposable(useMemo(() => new BoxGeometry(0.05, 0.03, 0.14).translate(0, 0.012, 0), []));
  const sail = useDisposable(
    useMemo(() => new ConeGeometry(0.035, 0.12, 3).scale(1, 1, 0.25).translate(0, 0.09, 0), []),
  );
  const wood = useDisposable(
    useMemo(() => new MeshStandardMaterial({ color: '#6b4a2f', roughness: 0.8, flatShading: true }), []),
  );
  const canvas = useDisposable(
    useMemo(() => new MeshStandardMaterial({ color: '#efe8d6', roughness: 0.9, flatShading: true }), []),
  );

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    ships.current.forEach((ship, index) => {
      if (!ship) return;
      const time = clock.elapsedTime + index * 1.7;
      ship.position.y = Math.sin(time * 1.3) * BOB_HEIGHT;
      ship.rotation.z = Math.sin(time * 0.9) * ROLL;
    });
  });

  return (
    <group raycast={() => null}>
      {spots.map(({ position, heading, quay }, index) => (
        <group key={index}>
          <ZoomGroup position={position} rotation={[0, heading, 0]} base={SHIP_SCALE} max={BUILDING_FACTOR}>
            <group ref={(ship) => void (ships.current[index] = ship)}>
              {models ? (
                <mesh
                  geometry={models.geometry.ship}
                  material={models.material}
                  scale={0.75}
                  raycast={() => null}
                />
              ) : (
                <>
                  <mesh geometry={hull} material={wood} raycast={() => null} />
                  <mesh geometry={sail} material={canvas} raycast={() => null} />
                </>
              )}
            </group>
          </ZoomGroup>
          {models && quay && (
            <ZoomGroup
              position={quay}
              rotation={[0, heading + Math.PI, 0]}
              base={CRANE_SCALE}
              max={BUILDING_FACTOR}
            >
              <mesh geometry={models.geometry.crane} material={models.material} raycast={() => null} />
            </ZoomGroup>
          )}
        </group>
      ))}
    </group>
  );
}
