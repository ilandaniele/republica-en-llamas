import { useEffect, useState } from 'react';
import { BufferAttribute, BufferGeometry, MeshStandardMaterial } from 'three';
import type { ConquestForce } from '@republica/game-engine';
import { FORCE_BADGE } from '../map/warMarks.js';
import type { Mesh } from 'three';
import { foliageMaterial } from './graphics/foliage.js';
import { weathered } from './graphics/surface.js';
import { loadMapPack } from './pack/mapPack.js';
import { MODEL_FOLDER } from './pack/models.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Props built in Blender by `art/blender/map_models.py`; each is one vertex-coloured mesh. */
export const MODEL_NAMES = [
  'house',
  'chalet',
  'apartment',
  'tower',
  'adobe_block',
  'timber_block',
  'cabin_block',
  'suburb',
  'statehouse',
  'church',
  'plaza',
  'street',
  'stadium',
  'tower_brick',
  'tower_slab',
  'skyscraper',
  'apartment_old',
  'apartment_modern',
  'monoblock',
  'park',
  'factory',
  'refinery',
  'station',
  'quinta',
  'church_colonial',
  'church_gothic',
  'church_modern',
  'plaza_round',
  'plaza_dry',
  'statehouse_colonial',
  'statehouse_modern',
  'flag_monument',
  'independence_house',
  'civic_centre',
  'lighthouse',
  'casino',
  'city_arch',
  'hanging_bridge',
  'glory_hill',
  'statue_hill',
  'twin_congress',
  'harbour_tower',
  'stadium_oval',
  'stadium_oval_sky',
  'stadium_roofed',
  'stadium_domes',
  'stadium_stands',
  'obelisk',
  'casa_rosada',
  'congreso',
  'estancia',
  'rancho',
  'cabin',
  'stilt_house',
  'windmill',
  'windmill_rotor',
  'wind_turbine',
  'wind_rotor',
  'silo',
  'oil_pump',
  'water_tower',
  'vineyard',
  'dam',
  'grove',
  'firs',
  'tuft',
  'soldier',
  'rebel',
  'gendarme',
  'tank',
  'apc',
  'police_car',
  'barricade',
  'protest',
  'grain_truck',
  'coach',
  'ship',
  'crane',
  'islet',
  'artillery',
  'destroyer',
  'submarine',
  'drone',
  'swarm',
  'hero',
  'hero_president',
  'hero_rebel',
  'siege_camp',
  'bomb_site',
  'crater',
] as const;

export type MapModelName = (typeof MODEL_NAMES)[number];

type Geometries = Record<MapModelName, BufferGeometry>;

export interface MapModels {
  geometry: Geometries;
  /** The same models without their smallest parts, for anything but a close look. */
  light: Geometries;
  /** One material for every model: colours come from the vertices, tinted per instance. */
  material: MeshStandardMaterial;
  /** Leaves and grass, which take their outline from a texture. */
  foliage: MeshStandardMaterial;
  /** The infantry pawn's greys tinted with each force's badge colour. */
  forceMaterials: Record<ConquestForce, MeshStandardMaterial>;
}

const PLANTS: ReadonlySet<MapModelName> = new Set(['grove', 'firs', 'tuft']);

export const materialOf = (models: MapModels, name: MapModelName): MeshStandardMaterial =>
  PLANTS.has(name) ? models.foliage : models.material;

let pending: Promise<MapModels | null> | null = null;
let ready: MapModels | null = null;

async function loadGeometry(loader: GLTFLoader, name: MapModelName): Promise<BufferGeometry> {
  const packed = (await loadMapPack())?.get(MODEL_FOLDER + name);
  const gltf = packed
    ? await loader.parseAsync(packed.slice().buffer, '')
    : await loader.loadAsync(`${import.meta.env.BASE_URL}models/${name}.glb`);
  let geometry: BufferGeometry | null = null;
  gltf.scene.traverse((child) => {
    if ((child as Mesh).isMesh) geometry ??= (child as Mesh).geometry;
  });
  return geometry!;
}

/** The first triangles of a model are its light version: how many indices they take comes in the file. */
export function lightGeometry(full: BufferGeometry): BufferGeometry {
  const core = full.userData.core as number | undefined;
  if (!core || core === full.index!.count) return full;
  const light = new BufferGeometry();
  light.setIndex(full.index);
  for (const [name, attribute] of Object.entries(full.attributes)) light.setAttribute(name, attribute);
  light.setDrawRange(0, core);
  full.computeBoundingBox();
  light.boundingBox = full.boundingBox;
  return light;
}

/** One model that fails must not take the rest of the map with it: it comes out empty. */
const loadOrEmpty = (loader: GLTFLoader, name: MapModelName): Promise<BufferGeometry> =>
  loadGeometry(loader, name)
    .catch(() => loadGeometry(loader, name))
    .catch(emptyGeometry);

function emptyGeometry(): BufferGeometry {
  const empty = new BufferGeometry();
  empty.setAttribute('position', new BufferAttribute(new Float32Array(0), 3));
  empty.setIndex([]);
  return empty;
}

const byName = (geometries: BufferGeometry[]) =>
  Object.fromEntries(MODEL_NAMES.map((name, index) => [name, geometries[index]])) as Geometries;

async function loadModels(): Promise<MapModels | null> {
  try {
    const loader = new GLTFLoader();
    const geometries = await Promise.all(MODEL_NAMES.map((name) => loadOrEmpty(loader, name)));
    return {
      geometry: byName(geometries),
      light: byName(geometries.map(lightGeometry)),
      material: weathered(new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })),
      foliage: foliageMaterial(),
      forceMaterials: Object.fromEntries(
        Object.entries(FORCE_BADGE).map(([force, { text }]) => [
          force,
          weathered(new MeshStandardMaterial({ vertexColors: true, color: text, roughness: 0.7 })),
        ]),
      ) as Record<ConquestForce, MeshStandardMaterial>,
    };
  } catch {
    return null;
  }
}

/** Starts the download, or joins the one under way. */
export function preloadModels(): Promise<MapModels | null> {
  pending ??= loadModels().then((loaded) => (ready = loaded));
  return pending;
}

/** The Blender models once loaded (shared by every caller), or null while loading or if they fail. */
export function useMapModels(): MapModels | null {
  const [models, setModels] = useState(ready);
  useEffect(() => {
    let live = true;
    void preloadModels().then((loaded) => live && setModels(loaded));
    return () => {
      live = false;
    };
  }, []);
  return models;
}
