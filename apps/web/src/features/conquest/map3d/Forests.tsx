import { useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Color, ConeGeometry, MeshStandardMaterial, Object3D } from 'three';
import type { BufferGeometry, InstancedMesh, Material } from 'three';
import { unproject } from '../map/geography.js';
import type { Point } from '../map/rings.js';
import { treeSpots } from './campaign.js';
import { useMapModels } from './models.js';
import { useDisposable } from './resources.js';
import { terrainY } from './terrainMesh.js';
import { toWorld } from './world.js';

/** South of this latitude the woods are Andean-Patagonian conifers; north of it, broadleaf forest. */
/** Trees at the same reduced scale as the towns so a forest reads as a forest, not a few giants. */
const TREE_SCALE = 0.55;
const CONIFER_LATITUDE = -38;

const placer = new Object3D();
const shade = new Color();

type Tint = (index: number, color: Color) => Color;

const greenTint: Tint = (index, color) =>
  color.setHSL(0.3 + (index % 7) * 0.012, 0.45, 0.17 + (index % 5) * 0.02);
const lightTint: Tint = (index, color) => color.setScalar(0.8 + (index % 5) * 0.05);

/** One instanced draw call for a set of trees of the same model. */
function Stand({
  spots,
  geometry,
  material,
  tint,
}: {
  spots: readonly Point[];
  geometry: BufferGeometry;
  material: Material;
  tint: Tint;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const trees = mesh.current!;
    spots.forEach(([x, y], index) => {
      const [wx, wz] = toWorld(x, y);
      const scale = TREE_SCALE * (0.7 + ((index * 7919) % 100) / 160);
      placer.position.set(wx, terrainY(x, y), wz);
      placer.rotation.set(0, index * 1.3, 0);
      placer.scale.set(scale, scale * (0.9 + (index % 3) * 0.12), scale);
      placer.updateMatrix();
      trees.setMatrixAt(index, placer.matrix);
      trees.setColorAt(index, tint(index, shade));
    });
    trees.count = spots.length;
    trees.instanceMatrix.needsUpdate = true;
    if (trees.instanceColor) trees.instanceColor.needsUpdate = true;
    trees.computeBoundingSphere();
    invalidate();
  }, [spots, tint, invalidate]);

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, material, Math.max(1, spots.length)]}
      dispose={null}
      raycast={() => null}
    />
  );
}

/** Instanced woods over the forest biomes: Blender pines and broadleaf trees, cones while they load. */
export function Forests() {
  const models = useMapModels();
  const spots = useMemo(() => treeSpots(), []);
  const [conifers, broadleaf] = useMemo(() => {
    const isConifer = ([x, y]: Point) => unproject(x, y)[1] < CONIFER_LATITUDE;
    return [spots.filter(isConifer), spots.filter((spot) => !isConifer(spot))];
  }, [spots]);
  const cone = useDisposable(useMemo(() => new ConeGeometry(0.075, 0.22, 5).translate(0, 0.11, 0), []));
  const plain = useDisposable(
    useMemo(() => new MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true }), []),
  );

  if (!models) return <Stand spots={spots} geometry={cone} material={plain} tint={greenTint} />;
  return (
    <>
      <Stand spots={conifers} geometry={models.geometry.pine} material={models.material} tint={lightTint} />
      <Stand
        spots={broadleaf}
        geometry={models.geometry.broadleaf}
        material={models.material}
        tint={lightTint}
      />
    </>
  );
}
