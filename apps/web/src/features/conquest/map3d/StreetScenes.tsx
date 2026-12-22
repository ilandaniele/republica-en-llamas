import { useMemo } from 'react';
import { unrestScenes } from '../map/unrestScenes.js';
import type { UnrestScene } from '../map/unrestScenes.js';
import type { ConquestProvince } from '@republica/game-engine';
import { cityAnchor, cityPoint } from './campaign.js';
import { Fire } from './Fire.js';
import { Instances } from './Instances.js';
import { placed } from './placement.js';
import { useMapModels } from './models.js';
import type { MapModels } from './models.js';
import { terrainY } from './terrainMesh.js';
import { WORLD_SCALE } from './world.js';
import { ZoomGroup } from './ZoomGroup.js';

const GROUND_LIFT = 0.02;
/** Where each scene stands around the town: degrees clockwise from east, seen from above. */
const BEARING: Record<UnrestScene, number> = { protest: 48, police: 132, pickets: 340, turmoil: 200 };
const TOWN_GAP = 0.11;
/** Larger than the town on the wide views: unrest has to read from there, houses do not. */
const SCENE_FACTOR = 0.8;

/** Half the width of a scene: it stands on the highest ground under it so no slope swallows it. */
const SCENE_REACH = 0.08;
const UNDERFOOT = [
  [0, 0],
  [SCENE_REACH, 0],
  [-SCENE_REACH, 0],
  [0, SCENE_REACH],
  [0, -SCENE_REACH],
] as const;

/** Offset from a capital to a spot at a bearing and distance, following the terrain. */
function standing(id: string, bearing: number, distance: number): [number, number, number] {
  const angle = (bearing * Math.PI) / 180;
  const x = Math.cos(angle) * distance;
  const z = Math.sin(angle) * distance;
  const [cityX, cityY] = cityPoint(id);
  const ground = UNDERFOOT.map(([dx, dz]) =>
    terrainY(cityX + (x + dx) / WORLD_SCALE, cityY + (z + dz) / WORLD_SCALE),
  );
  return [x, Math.max(...ground) - terrainY(cityX, cityY) + GROUND_LIFT, z];
}

const CARS = [placed([0, 0, 0], 0.4), placed([0.07, 0, 0.03], -0.3), placed([-0.06, 0, 0.05], 1.2)];
const CROWD = [placed([0, 0, 0], 0.25, 1.6)];
const ROADBLOCK = [placed([-0.06, 0, 0], 0.25, 1.1), placed([0.08, 0, 0.03], -0.35, 1.1)];
const BURNING_TYRES = [
  [0.01, 0, 0.05],
  [-0.05, 0.03, 0],
  [0.09, 0.03, 0.03],
] as const;
const BARRICADE = [placed([-0.1, 0, 0.06], 0.5, 1.6)];
const BLAZE = [[0, 0, 0]] as const;

function Scene({
  scene,
  models,
  reducedMotion,
}: {
  scene: UnrestScene;
  models: MapModels;
  reducedMotion: boolean;
}) {
  const { geometry, material } = models;
  switch (scene) {
    case 'police':
      return <Instances geometry={geometry.police_car} material={material} matrices={CARS} />;
    case 'protest':
      return <Instances geometry={geometry.protest} material={material} matrices={CROWD} />;
    case 'pickets':
      return (
        <>
          <Instances geometry={geometry.barricade} material={material} matrices={ROADBLOCK} />
          <Fire flames={BURNING_TYRES} flameSize={0.55} puffs={12} rise={0.6} reducedMotion={reducedMotion} />
        </>
      );
    case 'turmoil':
      return (
        <>
          <Instances geometry={geometry.barricade} material={material} matrices={BARRICADE} />
          <Fire flames={BLAZE} flameSize={1} puffs={16} rise={1.05} reducedMotion={reducedMotion} />
        </>
      );
  }
}

/** What unrest looks like around a provincial capital: patrols, then a march, then pickets, then fire. */
export function StreetScenes({
  province,
  townRadius,
  reducedMotion,
}: {
  province: ConquestProvince;
  townRadius: number;
  reducedMotion: boolean;
}) {
  const models = useMapModels();
  const { id } = province;
  const base = useMemo(() => cityAnchor(id), [id]);
  const scenes = unrestScenes(province);
  if (!models || scenes.length === 0) return null;
  return (
    <ZoomGroup position={base} base={1} max={SCENE_FACTOR}>
      {scenes.map((scene) => (
        <group key={scene} position={standing(id, BEARING[scene], townRadius + TOWN_GAP)}>
          <Scene scene={scene} models={models} reducedMotion={reducedMotion} />
        </group>
      ))}
    </ZoomGroup>
  );
}
