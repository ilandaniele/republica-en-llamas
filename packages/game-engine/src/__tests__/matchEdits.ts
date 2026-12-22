import { FORCE_RECRUITS, muster } from '../conquest/forces.js';
import type { ConquestMatch, ConquestPlayer, ConquestProvince, ConquestSeat } from '../index.js';

export function editSeat(
  match: ConquestMatch,
  id: string,
  career: Partial<ConquestPlayer>,
  extra: Partial<ConquestSeat> = {},
): ConquestMatch {
  const seats = match.seats.map((seat) =>
    seat.id === id
      ? { ...seat, ...extra, career: { ...seat.career, ...career } as typeof seat.career }
      : seat,
  );
  return { ...match, seats };
}

/** Changes a province; a new garrison is all of the type its force recruits. */
export function editProvince(
  match: ConquestMatch,
  id: string,
  update: Partial<ConquestProvince>,
): ConquestMatch {
  const province = { ...match.provinces[id]!, ...update };
  const isRaised = update.troops !== undefined || update.force !== undefined;
  const garrison = isRaised ? muster(province, province.troops, FORCE_RECRUITS[province.force]) : {};
  return { ...match, provinces: { ...match.provinces, [id]: { ...province, ...garrison } } };
}

export const seat = (match: ConquestMatch, id: string) => match.seats.find((entry) => entry.id === id)!;
