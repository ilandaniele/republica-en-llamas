import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ConeGeometry, IcosahedronGeometry, MeshBasicMaterial, Vector3 } from 'three';
import type { Group } from 'three';
import { useDisposable } from './resources.js';
import { cityAnchor } from './campaign.js';
import { useMapModels } from './models.js';

const PUFFS = 7;
const RISE = 1;
const RISE_SPEED = 0.18;
const OFFSET = new Vector3(0.16, 0.02, 0.1);

/** A fire beside the capital with a column of smoke drifting up from it. */
export function Turmoil({ id, reducedMotion }: { id: string; reducedMotion: boolean }) {
  const models = useMapModels();
  const puffs = useRef<Group>(null);
  const base = useMemo(() => cityAnchor(id).add(OFFSET), [id]);
  const puff = useDisposable(useMemo(() => new IcosahedronGeometry(0.08, 1), []));
  const flame = useDisposable(useMemo(() => new ConeGeometry(0.08, 0.2, 6).translate(0, 0.1, 0), []));
  const smoke = useDisposable(
    useMemo(
      () => new MeshBasicMaterial({ color: '#2b2826', transparent: true, opacity: 0.7, depthWrite: false }),
      [],
    ),
  );
  const fire = useDisposable(useMemo(() => new MeshBasicMaterial({ color: '#ff7a1a' }), []));

  useFrame((_, delta) => {
    if (reducedMotion || !puffs.current) return;
    for (const child of puffs.current.children) {
      child.position.y = (child.position.y + delta * RISE_SPEED) % RISE;
      child.scale.setScalar(0.7 + (child.position.y / RISE) * 1.6);
    }
  });

  return (
    <group position={base} raycast={() => null}>
      <mesh geometry={flame} material={fire} raycast={() => null} />
      {models && (
        <mesh
          geometry={models.geometry.barricade}
          material={models.material}
          position={[-0.1, 0, 0.06]}
          rotation={[0, 0.5, 0]}
          scale={1.6}
          raycast={() => null}
        />
      )}
      <group ref={puffs}>
        {Array.from({ length: PUFFS }, (_, index) => {
          const y = 0.1 + (index / PUFFS) * (RISE - 0.1);
          return (
            <mesh
              key={index}
              geometry={puff}
              material={smoke}
              position={[Math.sin(index * 1.7) * 0.03, y, Math.cos(index * 1.3) * 0.03]}
              scale={0.7 + (y / RISE) * 1.6}
              raycast={() => null}
            />
          );
        })}
      </group>
    </group>
  );
}
