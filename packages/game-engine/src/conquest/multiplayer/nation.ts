import { driftEconomy } from '../economy.js';
import { settleMeasures } from '../measures.js';
import { runGovernment } from '../politics/government.js';
import { collectDues } from '../politics/nominees.js';
import { payPacts } from '../politics/pacts.js';
import { runLife } from '../signatures.js';
import { runSiege } from '../siege.js';
import { drift, payOffice, wearOffice } from '../turn.js';
import type { ConquestState } from '../types.js';
import { runCells } from '../uprising.js';
import { collectLevy } from '../war.js';
import { INCUMBENT_POINTS, isPaidAsIncumbent } from './incumbent.js';
import { isSeatActive, isSeatGone, updateSeat } from './seats.js';
import type { ConquestMatch, ConquestSeat } from './types.js';
import { playNation, playSeat } from './view.js';

function forSeats(
  match: ConquestMatch,
  plays: (seat: ConquestSeat) => boolean,
  rule: (view: ConquestState) => ConquestState,
): ConquestMatch {
  return match.seats.filter(plays).reduce((next, { id }) => playSeat(next, id, rule), match);
}

/**
 * Office pay, levies and wear of each seat. Those the AI covers for keep their points frozen, and the
 * president the match opened with earns a flat amount.
 */
export function payAndWear(match: ConquestMatch): ConquestMatch {
  const paid = forSeats(
    match,
    (seat) => !isSeatGone(seat),
    (view) => wearOffice(collectLevy(payOffice(runCells(view)))),
  );
  return match.seats
    .filter((seat) => seat.ai || isPaidAsIncumbent(seat))
    .reduce(
      (next, { id, ai, score }) =>
        updateSeat(next, id, () => ({ score: ai ? score : score + INCUMBENT_POINTS })),
      paid,
    );
}

const runCountry = (view: ConquestState) => driftEconomy(runSiege(settleMeasures(runGovernment(view))));

/**
 * What the country lives through in a round, in the solo order. Whatever happens to everyone (the
 * provinces, the government's programme, the bills of past measures, the siege and the economy) runs
 * once; each seat's strikes, classrooms, governors and allies run for that seat.
 */
export function runMatchNation(match: ConquestMatch): ConquestMatch {
  const drifted = playNation(match, drift);
  const lived = forSeats(drifted, isSeatActive, (view) => {
    const settled = runLife(view);
    return settled.politics ? payPacts(collectDues(settled)) : settled;
  });
  return playNation(lived, runCountry);
}
