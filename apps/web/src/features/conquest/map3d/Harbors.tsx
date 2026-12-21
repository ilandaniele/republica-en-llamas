import { useMemo } from 'react';
import { BoxGeometry, ConeGeometry, MeshStandardMaterial } from 'three';
import { harborSpots } from './campaign.js';
import { useMapModels } from './models.js';
import { useDisposable } from './resources.js';

const SHIP_SCALE = 2.6;

/** A merchant ship moored off each Atlantic port: hull, deck house and a white sail. */
export function Harbors() {
  const models = useMapModels();
  const spots = useMemo(() => harborSpots(), []);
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
  return (
    <group raycast={() => null}>
      {spots.map(({ position, heading }, index) => (
        <group key={index} position={position} rotation={[0, heading, 0]} scale={SHIP_SCALE}>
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
      ))}
    </group>
  );
}
