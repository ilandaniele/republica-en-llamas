import { useMemo } from 'react';
import { Crowd } from './Crowd.js';
import { useMapModels } from './models.js';
import { TRAFFIC_SEEN, trafficSites } from './sceneSites.js';

/** Grain trucks and coaches on the roads between the capitals; plain boxes would say nothing, so they need models. */
export function Traffic() {
  const models = useMapModels();
  const sites = useMemo(() => trafficSites(), []);
  return models && <Crowd sites={sites} nearDistance={TRAFFIC_SEEN[1]} />;
}
