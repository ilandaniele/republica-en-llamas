import { useMemo } from 'react';
import { Crowd } from './Crowd.js';
import { TRAFFIC_SEEN, trafficSites } from './sceneSites.js';

/** Grain trucks and coaches on the roads between the capitals. */
export function Traffic() {
  const sites = useMemo(() => trafficSites(), []);
  return <Crowd sites={sites} nearDistance={TRAFFIC_SEEN[1]} />;
}
