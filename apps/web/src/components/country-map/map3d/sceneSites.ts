import { Color, Vector3 } from 'three';
import { unproject } from '../map/geography.js';
import { harborSpots, landmarkSpots, trafficSpots, treeSpots } from './campaign.js';
import type { LandmarkModel } from './campaign.js';
import type { CrowdSite, Seen } from './crowdPlan.js';
import { groundAt } from './ground.js';
import type { MapModelName } from './models.js';
import { placed } from './placement.js';
import { toWorld } from './world.js';

export interface RotorPart {
  model: MapModelName;
  /** Where the hub sits on its tower (glTF axes). */
  hub: readonly [number, number, number];
  /** Radians per second. */
  speed: number;
}

export const LANDMARK_SCALE = 0.72;
/** Landmarks whose tower a crowd draws and whose blades spin apart from it. */
export const ROTORS: Partial<Record<LandmarkModel, RotorPart>> = {
  windmill: { model: 'windmill_rotor', hub: [0, 0.208, 0.012], speed: 1.6 },
  wind_turbine: { model: 'wind_rotor', hub: [0, 0.264, 0.012], speed: 0.9 },
};

/** Where each region's trade shows: towers stand upright and the rest leans with the ground. */
export function landmarkSites(): CrowdSite[] {
  return landmarkSpots().map(({ model, position, turn }) => {
    const { normal, province } = groundAt(position.x, position.z);
    const matrix = placed([0, 0, 0], turn, LANDMARK_SCALE, model in ROTORS ? undefined : normal);
    return { position, province, zoom: true, props: [{ model, matrix, hasShadow: true }] };
  });
}

/** Where each port keeps its crane, facing the ship. */
export function quaySites(): CrowdSite[] {
  return harborSpots().map(({ quay, heading }) => {
    const { province } = groundAt(quay.x, quay.z);
    const matrix = placed([0, 0, 0], heading + Math.PI);
    return { position: quay, province, zoom: true, props: [{ model: 'crane' as const, matrix }] };
  });
}

const TRAFFIC_SCALE = 0.62;
export const TRAFFIC_SEEN: Seen = [6, 9];

/** Grain trucks and coaches on the roads between the capitals. */
export function trafficSites(): CrowdSite[] {
  return trafficSpots().map(({ position, turn }, index) => {
    const { normal, province } = groundAt(position.x, position.z);
    const model = index % 3 ? 'grain_truck' : 'coach';
    const matrix = placed([0, 0, 0], turn, TRAFFIC_SCALE, normal);
    return {
      position,
      province,
      zoom: true,
      props: [{ model, matrix, hasShadow: true, seen: TRAFFIC_SEEN }],
    };
  });
}

/** Patches of wood at the same reduced scale as the towns. */
const TREE_SCALE = 0.32;
/** South of this latitude the woods are Andean-Patagonian conifers; north of it, broadleaf forest. */
const CONIFER_LATITUDE = -38;
const SHADES = [1.15, 1.3, 1.4, 1.5, 1.65].map((light) => new Color(light, light, light * 0.94));

/** Woods over the forest biomes, but for the places people have cleared. */
export function treeSites(isCleared: (x: number, y: number) => boolean = () => false): CrowdSite[] {
  return treeSpots().flatMap(([x, y], index) => {
    if (isCleared(x, y)) return [];
    const [wx, wz] = toWorld(x, y);
    const { y: height, province, isLand } = groundAt(wx, wz);
    if (!isLand) return [];
    const scale = TREE_SCALE * (0.7 + ((index * 7919) % 100) / 160);
    return {
      position: new Vector3(wx, height, wz),
      zoom: false,
      province,
      props: [
        {
          model: unproject(x, y)[1] < CONIFER_LATITUDE ? ('pine' as const) : ('broadleaf' as const),
          matrix: placed([0, 0, 0], index * 1.3, scale),
          hasShadow: true,
          tint: SHADES[index % SHADES.length]!,
        },
      ],
    };
  });
}
