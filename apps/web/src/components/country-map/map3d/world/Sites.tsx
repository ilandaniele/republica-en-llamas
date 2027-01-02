import { useMemo } from 'react';
import type { Vector3 } from 'three';
import type { PlaceKind } from '@republica/game-engine';
import type { MapGarrison, MapSite } from '../../world/mapWorld.js';
import { FORCE_BADGE } from '../../map/warMarks.js';
import { MapLabel } from '../MapLabel.js';
import { Model } from '../Model.js';
import type { MapModelName, MapModels } from '../models.js';
import { PlaceLabel } from '../PlaceLabel.js';
import { ZoomGroup } from '../ZoomGroup.js';
import { BUILDING_FACTOR } from '../zoomScale.js';
import { harborSpots } from '../campaign.js';
import { cellSpot } from './cells.js';

interface SitePart {
  model: MapModelName;
  at: readonly [x: number, z: number];
  turn: number;
  scale: number;
}

const SITE_PARTS: Record<PlaceKind, readonly SitePart[]> = {
  base: [
    { model: 'water_tower', at: [-0.07, -0.04], turn: 0, scale: 0.8 },
    { model: 'siege_camp', at: [0.05, 0.02], turn: 0.5, scale: 0.6 },
  ],
  naval: [{ model: 'crane', at: [0, 0], turn: 1.2, scale: 0.7 }],
  oil: [
    { model: 'oil_pump', at: [-0.05, 0], turn: 0.4, scale: 0.9 },
    { model: 'oil_pump', at: [0.06, 0.05], turn: 1, scale: 0.9 },
  ],
  university: [{ model: 'statehouse', at: [0, 0], turn: 0.3, scale: 0.8 }],
  port: [{ model: 'crane', at: [0, 0], turn: 0.6, scale: 0.7 }],
  shrine: [{ model: 'church', at: [0, 0], turn: 0.2, scale: 1.1 }],
  border: [
    { model: 'barricade', at: [0, 0.03], turn: 0, scale: 0.7 },
    { model: 'grain_truck', at: [0.04, -0.05], turn: 1.4, scale: 0.8 },
  ],
  farm: [
    { model: 'estancia', at: [-0.03, 0], turn: 0.3, scale: 0.8 },
    { model: 'silo', at: [0.09, 0.03], turn: 0, scale: 0.6 },
  ],
  mine: [{ model: 'silo', at: [0, 0], turn: 0.7, scale: 0.8 }],
};
/** A port this close to an anchorage is already drawn there, with its crane on the quay. */
const HARBOR_REACH = 0.5;
const hasHarbor = (spot: Vector3) => harborSpots().some(({ quay }) => quay.distanceTo(spot) < HARBOR_REACH);
/** Seen from the middle views on, under any city. */
const SITE_RANK = { rank: 30, reach: 3.2 } as const;

function Site({ site, models }: { site: MapSite; models: MapModels }) {
  const spot = useMemo(() => cellSpot(site.cell), [site.cell]);
  const parts = useMemo(
    () => (site.kind === 'port' && hasHarbor(spot) ? [] : SITE_PARTS[site.kind as PlaceKind]),
    [site.kind, spot],
  );
  return (
    <ZoomGroup position={spot} base={1} max={BUILDING_FACTOR}>
      {parts.map(({ model, at: [x, z], turn, scale }, index) => (
        <Model
          key={index}
          name={model}
          models={models}
          position={[x, 0, z]}
          rotation={[0, turn, 0]}
          scale={scale}
        />
      ))}
      <PlaceLabel position={[0, 0, 0.1]} name={site.name} kind="site" drop={8} {...SITE_RANK} />
    </ZoomGroup>
  );
}

/** Bases, ports, universities, shrines and the other places where something can be done. */
export function Sites({ sites, models }: { sites: readonly MapSite[]; models: MapModels }) {
  return sites.map((site) => <Site key={site.id} site={site} models={models} />);
}

function GarrisonBadge({ province, cell, troops, force }: MapGarrison) {
  const spot = useMemo(() => cellSpot(cell), [cell]);
  const { fill, text } = FORCE_BADGE[force];
  return (
    <group position={spot}>
      <MapLabel
        position={[0, 0.16, -0.1]}
        text={String(troops)}
        className="conquest-3d-garrison"
        layer={1}
        style={{ background: fill, color: text, borderColor: text }}
        data={{ garrison: province }}
      />
    </group>
  );
}

/** How many troops hold each provincial capital, and for whom. */
export function Garrisons({ garrisons }: { garrisons: readonly MapGarrison[] }) {
  return garrisons.map((garrison) => <GarrisonBadge key={garrison.province} {...garrison} />);
}
