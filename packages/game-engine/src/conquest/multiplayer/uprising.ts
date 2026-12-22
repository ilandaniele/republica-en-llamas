import { CAPITAL } from '../constants.js';
import { startCivilWar } from '../rising.js';
import type { ConquestActionError } from '../rules.js';
import type { ConquestState } from '../types.js';
import { cellsReady } from '../uprising.js';
import { civilWarStrongholds, rebelBase } from '../war.js';
import { appendLog } from './seats.js';
import type { ConquestMatch, ConquestMatchAction } from './types.js';
import { absorbView, appendViewLog, seatView } from './view.js';
import { eliminate, provinceHolder, settleWar, startingArmies, withHolders } from './war.js';

/** Unheld provinces the seat's party governs outside the capital: they rise with it in a civil war. */
export function seatStrongholds(match: ConquestMatch, seatId: string): string[] {
  return civilWarStrongholds({ ...seatView(match, seatId), warMode: true })
    .filter((id) => !provinceHolder(match, id))
    .sort();
}

/**
 * What the match adds to the solo rules on rising: rooms that agreed to play without war have none, and
 * an army of one's own is not enough to split a country.
 */
export function risingError(
  match: ConquestMatch,
  seatId: string,
  { type }: ConquestMatchAction,
): ConquestActionError | null {
  if (type !== 'civil_war' && type !== 'organize_cell') return null;
  if (!match.war && !match.warOnCrisis) return 'war_disabled';
  if (type === 'organize_cell' || cellsReady(seatView(match, seatId))) return null;
  return seatStrongholds(match, seatId).length ? null : 'no_stronghold';
}

/** While a plan is only being checked the province always rises, so the check never depends on dice. */
function withSureRising(view: ConquestState): ConquestState {
  return { ...view, warMode: true, held: { ...view.held, [rebelBase(view)]: true } };
}

/** The provinces a rising turned, by the seat that leads it, together with the army it already had. */
function risenProvinces(match: ConquestMatch, seatId: string, after: ConquestState): Record<string, string> {
  const joined = Object.keys(after.provinces).filter((id) => {
    const holder = provinceHolder(match, id);
    const turned = match.provinces[id]!.force !== 'resistance';
    return after.provinces[id]!.force === 'resistance' && (turned || holder === seatId);
  });
  return Object.fromEntries(joined.map((id) => [id, seatId]));
}

/**
 * A seat rises with the solo rules: its cells fight for their province and, in a country at war, the
 * provinces its party governs follow. At peace this brings the war to everyone: the other seats raise
 * their armies. A capital the seat held stays loyal to the state, and a crushed rising ends its race.
 */
export function declareSeatCivilWar(match: ConquestMatch, seatId: string, simulate = false): ConquestMatch {
  const view = seatView(match, seatId);
  const after = startCivilWar({ ...(simulate ? withSureRising(view) : view), log: [] });
  const risen = risenProvinces(match, seatId, after);
  const told = appendViewLog(absorbView(match, seatId, after), seatId, after.log);
  if (!Object.keys(risen).length) return settleWar(eliminate(told, seatId));
  const { crisisTurns: _elapsed, ...warring } = told;
  const armed = match.war
    ? withHolders(warring, (holders) => {
        if (holders[CAPITAL] === seatId) delete holders[CAPITAL];
        Object.assign(holders, risen);
      })
    : startingArmies(warring, risen);
  const outbreak = match.war ? [] : [{ turn: match.turn, kind: 'war_outbreak' as const }];
  return appendLog(armed, { turn: match.turn, kind: 'civil_war', seat: seatId }, ...outbreak);
}
