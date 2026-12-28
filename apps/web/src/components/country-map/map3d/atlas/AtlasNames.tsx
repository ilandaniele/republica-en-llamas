import { project } from '../../map/geography.js';
import type { MapNation } from '../../world/mapWorld.js';
import { PlaceLabel } from '../PlaceLabel.js';
import { nationRank } from '../placeRanks.js';
import { toWorld } from '../world.js';

const LIFT = 0.4;

/** Every country by its name, as many as fit, with its standing in the mark before it. */
export function AtlasNames({ nations }: { nations: readonly MapNation[] }) {
  return nations.map(({ id, name, lon, lat, mark }, order) => {
    const [x, z] = toWorld(...project(lon, lat));
    return (
      <PlaceLabel
        key={id}
        position={[x, LIFT, z]}
        name={name}
        kind={`nation-${mark}`}
        {...nationRank(order)}
      />
    );
  });
}
