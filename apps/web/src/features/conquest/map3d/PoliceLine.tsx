import { useMemo } from 'react';
import { Vector3 } from 'three';
import { cityAnchor } from './campaign.js';
import { useMapModels } from './models.js';
import { ZoomGroup } from './ZoomGroup.js';

const OFFSET = new Vector3(-0.14, 0.02, 0.12);
const CARS = [
  { at: [0, 0, 0], turn: 0.4 },
  { at: [0.07, 0, 0.03], turn: -0.3 },
  { at: [-0.06, 0, 0.05], turn: 1.2 },
] as const;

/** Patrol cars pulled up beside a restless capital. */
export function PoliceLine({ id }: { id: string }) {
  const models = useMapModels();
  const base = useMemo(() => cityAnchor(id).add(OFFSET), [id]);
  if (!models) return null;
  return (
    <ZoomGroup position={base} base={1}>
      {CARS.map(({ at, turn }, index) => (
        <mesh
          key={index}
          geometry={models.geometry.police_car}
          material={models.material}
          position={at}
          rotation={[0, turn, 0]}
          raycast={() => null}
        />
      ))}
    </ZoomGroup>
  );
}
