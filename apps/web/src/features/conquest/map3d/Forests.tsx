import { useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Color, ConeGeometry, MeshStandardMaterial, Object3D } from 'three';
import type { InstancedMesh } from 'three';
import { treeSpots } from './campaign.js';
import { terrainY } from './terrainMesh.js';
import { useMapModels } from './models.js';
import { useDisposable } from './resources.js';
import { toWorld } from './world.js';

const placer = new Object3D();
const shade = new Color();

/** Instanced conifers and canopy over the forest biomes; one draw call for the whole country. */
export function Forests() {
  const models = useMapModels();
  const mesh = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const spots = useMemo(() => treeSpots(), []);
  const geometry = useDisposable(useMemo(() => new ConeGeometry(0.075, 0.22, 5).translate(0, 0.11, 0), []));
  const material = useDisposable(
    useMemo(() => new MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true }), []),
  );

  useLayoutEffect(() => {
    const trees = mesh.current!;
    spots.forEach(([x, y], index) => {
      const [wx, wz] = toWorld(x, y);
      const scale = 0.7 + ((index * 7919) % 100) / 160;
      placer.position.set(wx, terrainY(x, y), wz);
      placer.scale.set(scale, scale * (0.9 + (index % 3) * 0.12), scale);
      placer.updateMatrix();
      trees.setMatrixAt(index, placer.matrix);
      const tone = models
        ? shade.setScalar(0.8 + (index % 5) * 0.05)
        : shade.setHSL(0.3 + (index % 7) * 0.012, 0.45, 0.17 + (index % 5) * 0.02);
      trees.setColorAt(index, tone);
    });
    trees.count = spots.length;
    trees.instanceMatrix.needsUpdate = true;
    if (trees.instanceColor) trees.instanceColor.needsUpdate = true;
    trees.computeBoundingSphere();
    invalidate();
  }, [spots, models, invalidate]);

  return (
    <instancedMesh
      key={models ? 'model' : 'shape'}
      ref={mesh}
      args={[models?.geometry.pine ?? geometry, models?.material ?? material, Math.max(1, spots.length)]}
      dispose={null}
      raycast={() => null}
    />
  );
}
