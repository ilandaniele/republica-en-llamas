import { useMemo } from 'react';
import type { ComponentProps } from 'react';
import type { Vector3 } from 'three';
import { unrestScenes } from '../map/unrestScenes.js';
import type { UnrestScene } from '../map/unrestScenes.js';
import type { ConquestProvince } from '@republica/game-engine';
import { Fire } from './Fire.js';
import { groundAt } from './ground.js';
import { GroundedGroup } from './GroundedGroup.js';
import { Instances } from './Instances.js';
import type { Standing } from './placement.js';
import { useMapModels } from './models.js';
import type { MapModelName, MapModels } from './models.js';
import { townBase } from './townPlan.js';
import { ZoomGroup } from './ZoomGroup.js';
import { MIN_FACTOR } from './zoomScale.js';

/** Where each scene stands around the town: degrees clockwise from east, seen from above. */
const BEARING: Record<UnrestScene, number> = { protest: 48, police: 132, pickets: 340, turmoil: 200 };
const TOWN_GAP = 0.11;
/** Larger than the town on the wide views: unrest has to read from there, houses do not. */
const SCENE_FACTOR = 0.8;

type Offset = readonly [x: number, z: number];

/** Offset from a capital to a spot at a bearing and distance. */
function away(bearing: number, distance: number): Offset {
  const angle = (bearing * Math.PI) / 180;
  return [Math.cos(angle) * distance, Math.sin(angle) * distance];
}

/** Turns of a scene around its town, from the smallest, until it stands on dry land. */
const TURNS = [0, 30, -30, 60, -60, 90, -90, 130, -130, 180];
/** Room a scene takes around its middle. */
const SCENE_RADIUS = 0.1;

/** Where a scene stands at a bearing of its town, or as near to it as the coast allows, at every size it can have. */
function ashore(base: Vector3, bearing: number, distance: number): Offset {
  const isDry = ([x, z]: Offset) =>
    [MIN_FACTOR, SCENE_FACTOR].every((factor) => groundAt(base.x + x * factor, base.z + z * factor).isLand);
  const turn = TURNS.find((degrees) => isDry(away(bearing + degrees, distance + SCENE_RADIUS))) ?? 0;
  return away(bearing + turn, distance);
}

const copy = (x: number, z: number, turn: number, scale = 1): Standing => ({ at: [x, z], turn, scale });

const CARS = [copy(0, 0, 0.4, 0.6), copy(0.05, 0.02, -0.3, 0.6), copy(-0.04, 0.035, 1.2, 0.6)];
const CROWD = [copy(0, 0, 0.25, 1.6)];
const ROADBLOCK = [copy(-0.06, 0, 0.25, 1.1), copy(0.08, 0.03, -0.35, 1.1)];
const BURNING_TYRES = [
  [0.01, 0, 0.05],
  [-0.05, 0.03, 0],
  [0.09, 0.03, 0.03],
] as const;
const BARRICADE = [copy(-0.1, 0.06, 0.5, 1.6)];
const BLAZE = [[0, 0, 0]] as const;

const PROPS: Record<UnrestScene, { model: MapModelName; copies: readonly Standing[] }> = {
  police: { model: 'police_car', copies: CARS },
  protest: { model: 'protest', copies: CROWD },
  pickets: { model: 'barricade', copies: ROADBLOCK },
  turmoil: { model: 'barricade', copies: BARRICADE },
};
const FIRES: Partial<
  Record<UnrestScene, Pick<ComponentProps<typeof Fire>, 'flames' | 'flameSize' | 'puffs' | 'rise'>>
> = {
  pickets: { flames: BURNING_TYRES, flameSize: 0.55, puffs: 12, rise: 0.6 },
  turmoil: { flames: BLAZE, flameSize: 1, puffs: 16, rise: 1.05 },
};

function Scene({
  scene,
  models,
  origin,
  offset,
  reducedMotion,
}: {
  scene: UnrestScene;
  models: MapModels;
  origin: Vector3;
  offset: Offset;
  reducedMotion: boolean;
}) {
  const { model, copies } = PROPS[scene];
  const fire = FIRES[scene];
  const standing = useMemo(
    () => copies.map(({ at: [x, z], ...rest }) => ({ ...rest, at: [x + offset[0], z + offset[1]] as const })),
    [copies, offset],
  );
  return (
    <>
      <Instances name={model} models={models} origin={origin} copies={standing} />
      {fire && (
        <GroundedGroup origin={origin} at={offset}>
          <Fire {...fire} reducedMotion={reducedMotion} />
        </GroundedGroup>
      )}
    </>
  );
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
  const base = useMemo(() => townBase(id), [id]);
  const scenes = unrestScenes(province);
  const offsets = useMemo(() => {
    const at = (scene: UnrestScene) => ashore(base, BEARING[scene], townRadius + TOWN_GAP);
    return { protest: at('protest'), police: at('police'), pickets: at('pickets'), turmoil: at('turmoil') };
  }, [base, townRadius]);
  if (!models || scenes.length === 0) return null;
  return (
    <ZoomGroup position={base} base={1} max={SCENE_FACTOR}>
      {scenes.map((scene) => (
        <Scene
          key={scene}
          scene={scene}
          models={models}
          origin={base}
          offset={offsets[scene]}
          reducedMotion={reducedMotion}
        />
      ))}
    </ZoomGroup>
  );
}
