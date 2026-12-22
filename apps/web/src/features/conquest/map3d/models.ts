import { useEffect, useState } from 'react';
import { MeshStandardMaterial } from 'three';
import type { ConquestForce } from '@republica/game-engine';
import { FORCE_BADGE } from '../map/warMarks.js';
import type { BufferGeometry, Mesh } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Low-poly props built in Blender by `art/blender/map_models.py`; each is one vertex-coloured mesh. */
const MODEL_NAMES = [
  'house',
  'chalet',
  'apartment',
  'tower',
  'keep',
  'pine',
  'broadleaf',
  'ship',
  'soldier',
  'infantry',
  'obelisk',
  'windmill',
  'windmill_rotor',
  'crane',
  'casa_rosada',
  'congreso',
  'oil_pump',
  'tank',
  'apc',
  'police_car',
  'wind_turbine',
  'wind_rotor',
  'silo',
  'barricade',
  'protest',
  'estancia',
  'rancho',
  'cabin',
  'stilt_house',
  'gendarme',
  'rebel',
] as const;

export type MapModelName = (typeof MODEL_NAMES)[number];

export interface MapModels {
  geometry: Record<MapModelName, BufferGeometry>;
  /** One material for every model: colours come from the vertices, tinted per instance. */
  material: MeshStandardMaterial;
  /** The infantry pawn's greys tinted with each force's badge colour. */
  forceMaterials: Record<ConquestForce, MeshStandardMaterial>;
}

let pending: Promise<MapModels | null> | null = null;

async function loadGeometry(loader: GLTFLoader, name: MapModelName): Promise<BufferGeometry> {
  const gltf = await loader.loadAsync(`${import.meta.env.BASE_URL}models/${name}.glb`);
  let geometry: BufferGeometry | null = null;
  gltf.scene.traverse((child) => {
    if ((child as Mesh).isMesh) geometry ??= (child as Mesh).geometry;
  });
  return geometry!;
}

async function loadModels(): Promise<MapModels | null> {
  try {
    const loader = new GLTFLoader();
    const geometries = await Promise.all(MODEL_NAMES.map((name) => loadGeometry(loader, name)));
    return {
      geometry: Object.fromEntries(MODEL_NAMES.map((name, index) => [name, geometries[index]])) as Record<
        MapModelName,
        BufferGeometry
      >,
      material: new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
      forceMaterials: Object.fromEntries(
        Object.entries(FORCE_BADGE).map(([force, { text }]) => [
          force,
          new MeshStandardMaterial({ vertexColors: true, color: text, roughness: 0.7 }),
        ]),
      ) as Record<ConquestForce, MeshStandardMaterial>,
    };
  } catch {
    return null;
  }
}

/** The Blender models once loaded (shared by every caller), or null while loading or if they fail. */
export function useMapModels(): MapModels | null {
  const [models, setModels] = useState<MapModels | null>(null);
  useEffect(() => {
    let live = true;
    pending ??= loadModels();
    void pending.then((loaded) => live && setModels(loaded));
    return () => {
      live = false;
    };
  }, []);
  return models;
}
