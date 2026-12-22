import { useMemo } from 'react';
import { Color } from 'three';
import { useZoomScale } from './zoomScale.js';
import type { Matrix4 } from 'three';
import { CAPITAL_NAMES, cityAnchor } from './campaign.js';
import { useMapModels } from './models.js';
import { placements, townHouses } from './townLayout.js';
import { Instances } from './Instances.js';
import { PlaceLabel } from './MapLabel.js';
import { provinceRegion } from './regions.js';
import { BUILDING_KINDS, buildingLayers } from './buildingLayers.js';
import type { Layer } from './buildingLayers.js';
import type { MapResources } from './resources.js';

/** Provinces heavier than this grow a tall centre: one tower per step above it. */
const TOWER_FROM = 0.3;
const TOWER_STEP = 0.1;
const KEEP_HEIGHT = 0.17;
const FLAG_WIDTH = 0.13;
/** Board-game scale: towns read at the default camera distance. */
const TOWN_SCALE = 1;
/** Clears the coarser province surface so walls never sink into it. */
const TOWN_LIFT = 0.03;
const LABEL_OFFSET = [0, -0.04, 0.22] as const;

/** Facade colours multiplied into the light model colours so no two neighbouring buildings match. */
const FACADES = ['#ffffff', '#f3e6cf', '#e9c7a8', '#d9e4ec', '#e7dccb', '#cfd3d6', '#f0d6c8'].map(
  (hex) => new Color(hex),
);

/** One instanced mesh per layer, each drawn at every placement in its own facade colour. */
export function Buildings({
  layers,
  placements,
}: {
  layers: readonly Layer[];
  placements: readonly Matrix4[];
}) {
  return layers.map(([geometry, material]) => (
    <Instances
      key={geometry.uuid}
      geometry={geometry}
      material={material}
      matrices={placements}
      tints={FACADES}
    />
  ));
}

/**
 * The provincial capital as a small town: houses grow with the province's weight, heavy provinces
 * rise a centre of towers, and a keep flies the governing party's banner. Uses the Blender models
 * once loaded and simple shapes until then.
 */
export function Town({
  id,
  size,
  color,
  resources,
}: {
  id: string;
  size: number;
  color: string;
  resources: MapResources;
}) {
  const models = useMapModels();
  const zoom = useZoomScale(TOWN_SCALE);
  const base = useMemo(() => cityAnchor(id).setY(cityAnchor(id).y + TOWN_LIFT), [id]);
  const count = townHouses(size);
  const towers = Math.max(0, Math.round((size - TOWER_FROM) / TOWER_STEP));
  const banner = useMemo(() => new Color(color), [color]);
  const layout = useMemo(() => placements(count, towers, !models), [count, towers, models]);
  const layers = useMemo(() => {
    const shapes: Layer[] = [
      [resources.house, resources.houseMaterial],
      [resources.roof, resources.roofMaterial],
    ];
    if (!models)
      return {
        kinds: { tall: shapes, apartments: shapes, houses: shapes, regional: shapes },
        keep: [resources.keep, resources.houseMaterial] as Layer,
      };
    return {
      kinds: buildingLayers(models, provinceRegion(id)),
      keep: [models.geometry.keep, models.material] as Layer,
    };
  }, [models, resources, id]);

  return (
    <group ref={zoom} position={base} scale={TOWN_SCALE}>
      {BUILDING_KINDS.map((kind) => (
        <Buildings key={kind} layers={layers.kinds[kind]} placements={layout[kind]} />
      ))}
      <mesh geometry={layers.keep[0]} material={layers.keep[1]} />
      <mesh position={[FLAG_WIDTH / 2, KEEP_HEIGHT + 0.03, 0]}>
        <planeGeometry args={[FLAG_WIDTH, FLAG_WIDTH * 0.62]} />
        <meshBasicMaterial color={banner} side={2} />
      </mesh>
      <PlaceLabel position={LABEL_OFFSET} name={CAPITAL_NAMES[id]!} kind="city" />
    </group>
  );
}
