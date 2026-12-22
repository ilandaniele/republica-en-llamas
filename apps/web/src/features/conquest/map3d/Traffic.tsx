import { useMemo } from 'react';
import { trafficSpots } from './campaign.js';
import { Crowd } from './Crowd.js';
import type { CrowdSite, Seen } from './crowdPlan.js';
import { placed } from './placement.js';

const TRAFFIC_SEEN: Seen = [6, 9];

/** Grain trucks and coaches on the roads between the capitals. */
export function Traffic() {
  const sites = useMemo(
    () =>
      trafficSpots().map(({ position, turn }, index): CrowdSite => ({
        position,
        zoom: true,
        props: [
          {
            model: index % 3 ? 'grain_truck' : 'coach',
            matrix: placed([0, 0.012, 0], turn),
            seen: TRAFFIC_SEEN,
          },
        ],
      })),
    [],
  );
  return <Crowd sites={sites} nearDistance={TRAFFIC_SEEN[1]} />;
}
