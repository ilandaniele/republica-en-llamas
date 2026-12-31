import type { MapTown } from '../../world/mapWorld.js';
import { BUILDING_FACTOR } from '../zoomScale.js';
import { CellRing, RING_RADIUS } from './CellRing.js';
import { townSpot } from './townSpots.js';

const GOLD = '#ffd15c';
/** A thin band: this ring is much larger than that of a cell. */
const INNER = RING_RADIUS * 0.965;

/** The golden ring around the town the player is looking at. */
export function TownRing({
  town,
  sizes,
  reducedMotion,
}: {
  town: MapTown;
  sizes: Readonly<Record<string, number>>;
  reducedMotion: boolean;
}) {
  const spot = townSpot(town, sizes);
  if (!spot) return null;
  const size = spot.reach / RING_RADIUS / BUILDING_FACTOR;
  return (
    <CellRing
      cell={town.cell}
      at={spot.middle}
      color={GOLD}
      size={size}
      inner={INNER}
      max={BUILDING_FACTOR}
      isSteady={reducedMotion}
    />
  );
}
