import { Color, Matrix4 } from 'three';
import { argentineCitySpots } from './campaign.js';
import type { CitySpot } from './campaign.js';
import type { CrowdProp, CrowdSite, Seen } from './crowdPlan.js';
import { MARK } from './farModels.js';
import { hasFinePointer } from './pointer.js';
import { placed } from './placement.js';
import { RURAL_HOME, provinceRegion, ruralSpots } from './regions.js';
import { NOTHING } from './aftermath.js';
import { cityTown, provinceTown, townBase } from './townPlan.js';
import type { TownPlan } from './townPlan.js';
import { FACADE_TONES } from './townStyles.js';
import type { FacadeTone } from './townStyles.js';

/**
 * From here on towns are drawn with simple shapes. A computer can afford its real streets from the home view; on a
 * phone they are a few pixels wide.
 */
export const townNear = () => (hasFinePointer() ? 30 : 8);

/** Same reduced scale as the woods around them. */
const HOMESTEAD_SCALE = 0.42;

/** Homesteads are detail for whoever comes close: from the home view they would only be specks. */
const HOMESTEAD_SEEN: Seen = [6.5, 8.5];
const SUBURB_SEEN: Seen = [6, 8];
/** Distances at which the last building of a town and the one at its centre are gone. */
const OUTSKIRTS_GONE = 20;
const CENTRE_GONE = 42;
/** A building is at its full size this much closer than where it is gone. */
const FULL_SIZE = 0.65;
/** On the widest views a dot takes the place of the last buildings. */
const MARK_SEEN: Seen = [35, 25];
const MARK_RIM = new Color('#101c2b');
const MARK_FILL = { capital: new Color('#f6e7c1'), city: new Color('#cdc6b2') } as const;

/** Towns lose their outskirts first as the camera leaves, and end up as their centre alone. */
function seenFrom(index: number, count: number): Seen {
  const gone = CENTRE_GONE + (OUTSKIRTS_GONE - CENTRE_GONE) * Math.sqrt(index / count);
  return [gone * FULL_SIZE, gone];
}

/** A dot with a dark rim, `width` world units across. */
function mark(kind: keyof typeof MARK_FILL, width: number): CrowdProp[] {
  const disc = (across: number, height: number, tint: Color): CrowdProp => ({
    model: MARK,
    matrix: new Matrix4().makeScale(across, height, across),
    tint,
    seen: MARK_SEEN,
  });
  return [disc(width, 0.12, MARK_RIM), disc(width * 0.62, 0.15, MARK_FILL[kind])];
}
const CAPITAL_MARK = 0.46;
const cityMark = (size: number) => 0.28 + size * 0.1;

const OWN_COLOURS = new Color('#ffffff');
const FACADES = Object.fromEntries(
  Object.entries(FACADE_TONES).map(([tone, colours]) => [tone, colours.map((hex) => new Color(hex))]),
) as Record<FacadeTone, Color[]>;

function townProps({ pieces, sights, facades, suburbs, streets }: TownPlan): CrowdProp[] {
  const tints = FACADES[facades];
  return [
    ...pieces.map(({ model, matrix }, index) => ({
      model,
      matrix,
      tint: index < sights ? OWN_COLOURS : tints[(index * 3) % tints.length]!,
      seen: seenFrom(index, pieces.length),
    })),
    ...suburbs.map(({ model, matrix }) => ({ model, matrix, isGround: true, seen: SUBURB_SEEN })),
    ...streets.map((matrix, index) => ({
      model: 'street' as const,
      isGround: true,
      matrix,
      seen: seenFrom(index, streets.length),
    })),
  ];
}

/** The provincial capital; Buenos Aires has its monuments apart, in the capital marker. */
function townSite(id: string, size: number): CrowdSite {
  return {
    position: townBase(id),
    zoom: true,
    near: townNear(),
    props: [...townProps(provinceTown(id, size, provinceRegion(id))), ...mark('capital', CAPITAL_MARK)],
  };
}

export function citySite(city: CitySpot): CrowdSite {
  const { position, size, capital } = city;
  const dot = capital ? mark('capital', CAPITAL_MARK) : mark('city', cityMark(size));
  return {
    position,
    zoom: true,
    near: townNear(),
    props: [...townProps(cityTown(city)), ...dot],
  };
}

/** The estancias, ranchos, timber houses or cabins scattered over a province. */
function homesteadSites(id: string): CrowdSite[] {
  const model = RURAL_HOME[provinceRegion(id)];
  return ruralSpots(id).map(({ position, turn, normal }) => ({
    position,
    zoom: false,
    near: townNear(),
    props: [{ model, matrix: placed([0, 0, 0], turn, HOMESTEAD_SCALE, normal), seen: HOMESTEAD_SEEN }],
  }));
}

/** Everything still standing in a province: its capital, its other cities and its countryside. */
export function provinceSites(id: string, size: number, razed: ReadonlySet<string> = NOTHING): CrowdSite[] {
  return [
    ...(razed.has(id) ? [] : [townSite(id, size)]),
    ...argentineCitySpots(id)
      .filter(({ name }) => !razed.has(name))
      .map(citySite),
    ...homesteadSites(id),
  ];
}
