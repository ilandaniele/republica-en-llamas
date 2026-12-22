import { splitForces } from '../forces.js';
import { withLifeDefaults } from '../life.js';
import { openingCampaign, withPoliticsDefaults } from '../politics/state.js';
import { sharedPolitics } from './politicsView.js';
import { presidentSeat } from './seats.js';
import { bystanderView, seatView } from './view.js';
import type { ConquestMatch, ConquestSeat } from './types.js';

function withUnits(match: ConquestMatch): ConquestMatch {
  const provinces = Object.fromEntries(
    Object.entries(match.provinces).map(([id, p]) => [id, { ...p, units: p.units ?? splitForces(p) }]),
  );
  return { ...match, provinces };
}

function withSeatDefaults(match: ConquestMatch, seat: ConquestSeat): ConquestSeat {
  const view = withLifeDefaults(seatView(match, seat.id));
  const { party } = seat.career;
  return {
    ...seat,
    career: { ...view.player, party },
    life: view.life!,
    ...(match.economy && { politics: seat.politics ?? openingCampaign(match.turn) }),
  };
}

function withPolitics(match: ConquestMatch): ConquestMatch {
  if (match.politics || !match.economy) return match;
  const politics = sharedPolitics(withPoliticsDefaults(bystanderView(match)).politics!);
  return {
    ...match,
    politics: presidentSeat(match) ? { ...politics, government: null } : politics,
  };
}

const isCurrent = (match: ConquestMatch) =>
  Object.values(match.provinces).every(({ units }) => units) &&
  match.seats.every(({ life }) => life) &&
  (!!match.politics || !match.economy);

/**
 * Brings a match stored by an earlier version up to date: troops get their types, seats a life story
 * and, if they already shared an economy, a national politics. Returns the same match if there is
 * nothing to add.
 */
export function migrateConquestMatch(match: ConquestMatch): ConquestMatch {
  if (isCurrent(match)) return match;
  const sorted = withPolitics(withUnits(match));
  return { ...sorted, seats: sorted.seats.map((seat) => withSeatDefaults(sorted, seat)) };
}
