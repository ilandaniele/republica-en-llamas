import { useMemo } from 'react';
import { neighbourCitySpots } from './campaign.js';
import { Crowd } from './Crowd.js';
import { useMapModels } from './models.js';
import { landmarkSites, quaySites, trafficSites } from './sceneSites.js';
import { citySite, provinceSites } from './settlements.js';

/**
 * Everything people have built on the continent, in a single crowd: a house costs the same draw call whichever
 * province it stands in.
 */
export function Buildings({ sizes, razed }: { sizes: Record<string, number>; razed: ReadonlySet<string> }) {
  const models = useMapModels();
  const abroad = useMemo(() => neighbourCitySpots().map(citySite), []);
  // Lorries, windmills and cranes would be plain boxes without their models, which say nothing.
  const works = useMemo(
    () => (models ? [...landmarkSites(), ...quaySites(), ...trafficSites()] : []),
    [models],
  );
  const home = useMemo(
    () => Object.entries(sizes).flatMap(([id, size]) => provinceSites(id, size, razed)),
    [sizes, razed],
  );
  const sites = useMemo(() => [...home, ...abroad, ...works], [home, abroad, works]);
  return <Crowd sites={sites} />;
}
