import { clamp } from '../utils.js';
import {
  AI_PARTIES,
  CONQUEST_DEFAULTS,
  EXPOSURE,
  OFFICE_POINTS,
  OFFICE_WAGE,
  OFFICE_WEAR,
  WAR_UNREST_PRESSURE,
  WORLD_ACTION_POINTS,
} from './constants.js';
import { crisisPressure, runCollapse } from './collapse.js';
import { driftEconomy, economicPressure, realIncome } from './economy.js';
import { foundedOwnParty, higherOffice, holdElections, isElectionTurn } from './elections.js';
import { settleMeasures } from './measures.js';
import { runLife } from './signatures.js';
import { settlePath } from './paths.js';
import { settleElectionDay } from './politics/electionDay.js';
import { settleGovernment } from './politics/government.js';
import { drawTurnCard } from './politics/schedule.js';
import { runPolitics } from './politics/turn.js';
import { drawPresidentialCard, presidencyBonus, runNationalTurn, syncPresidency } from './presidency.js';
import { runSiege } from './siege.js';
import { runCells } from './uprising.js';
import { rollBetween, shiftSupport, stepRng } from './support.js';
import { settleHousehold } from './voter.js';
import { checkUprising, collectLevy, runHostileForces, settleResistance } from './war.js';
import { openWorldTurn, runWorld } from './world/turn.js';
import { settleLiving } from './world/money.js';
import { fortuneUpkeep } from './world/wealth.js';
import type { ConquestProvince, ConquestState } from './types.js';

/**
 * Points earned this turn: only while holding office; founding your own party pays 50% more
 * and a well-approved national government adds a bonus.
 */
export function turnPoints(state: ConquestState): number {
  const { status, office } = state.player;
  if (status !== 'active') return 0;
  const points = OFFICE_POINTS[office];
  return (foundedOwnParty(state) ? points + Math.floor(points / 2) : points) + presidencyBonus(state);
}

export function payOffice(state: ConquestState): ConquestState {
  const player = settlePath(state);
  const inOffice = player.status === 'active' && player.office !== 'civilian';
  return {
    ...state,
    score: state.score + turnPoints(state),
    player: {
      ...player,
      ...(inOffice && { reached: higherOffice(player.office, player.reached ?? player.office) }),
      funds:
        player.funds +
        (inOffice ? realIncome(state, OFFICE_WAGE[player.office] * 2) : 0) -
        fortuneUpkeep(state),
      renown: clamp(player.renown + (inOffice ? 1 : 0), 0, 100),
      security: Math.max(0, player.security - EXPOSURE[player.office]),
    },
  };
}

/** Governing wears the player's party down: locally, or everywhere once president. */
export function wearOffice(state: ConquestState): ConquestState {
  const { status, office, party, home } = state.player;
  if (status !== 'active' || office === 'civilian' || !party) return state;
  const worn = office === 'presidente' ? Object.keys(state.provinces) : [home];
  const provinces = { ...state.provinces };
  for (const id of worn) {
    provinces[id] = { ...provinces[id]!, support: shiftSupport(provinces[id]!.support, party, -OFFICE_WEAR) };
  }
  return { ...state, provinces };
}

function driftProvince(province: ConquestProvince, rng: () => number, pressure: number): ConquestProvince {
  const target = province.baseUnrest + pressure;
  const unrest = clamp(province.unrest + (target - province.unrest) * 0.1 + rollBetween(rng, -3, 4), 0, 100);
  const party = AI_PARTIES[Math.floor(rng() * AI_PARTIES.length)]!;
  let support = shiftSupport(province.support, party, rollBetween(rng, -1, 2));
  if (unrest > 60) support = shiftSupport(support, province.governor, -1);
  return { ...province, unrest, support };
}

export function drift(state: ConquestState): ConquestState {
  const [rng, next] = stepRng(state);
  const pressure =
    economicPressure(state) + crisisPressure(state) + (state.warMode ? WAR_UNREST_PRESSURE : 0);
  const provinces = Object.fromEntries(
    Object.keys(state.provinces)
      .sort()
      .map((id) => [id, driftProvince(state.provinces[id]!, rng, pressure)]),
  );
  return { ...next, provinces };
}

/** What the country lives through this turn: provinces, its politics, the player's strikes and classrooms, the bills of past measures, siege and economy. */
function runNation(state: ConquestState): ConquestState {
  return driftEconomy(runSiege(settleMeasures(runPolitics(runLife(drift(state))))));
}

function finishIfDone(state: ConquestState): ConquestState {
  const { turnLimit } = state;
  if (turnLimit === undefined || state.turn <= turnLimit) return state;
  if (state.isOver) return { ...state, turn: turnLimit };
  const status =
    state.player.status === 'active' || state.player.status === 'resistance'
      ? 'finished'
      : state.player.status;
  return { ...state, turn: turnLimit, isOver: true, player: { ...state.player, status } };
}

/** Actions a player has every turn. */
export const turnActions = ({ world }: ConquestState): number =>
  world ? WORLD_ACTION_POINTS : CONQUEST_DEFAULTS.actionPoints;

/**
 * Closes the turn: a voter's month, the national government while president, the search for secret cells, scoring and pay, provincial drift, the
 * national economy, hostile forces, elections, uprising and resistance checks, then the next event card (and the
 * president's classic card). The living world moves its armies and countries in between. Requires every pending
 * card answered.
 */
export function endConquestTurn(state: ConquestState): ConquestState {
  if (state.isOver || state.pendingEvent || state.presidency?.cardId || state.world?.cards.length)
    return state;
  const settled = settleHousehold(state);
  if (settled.isOver) return settled;
  let next = runCollapse(
    runNation(wearOffice(collectLevy(settleLiving(payOffice(runCells(runNationalTurn(settled))))))),
  );
  if (next.world) next = checkUprising(runWorld(next));
  else if (next.warMode) next = checkUprising(runHostileForces(next));
  next = { ...next, turn: next.turn + 1, actionPoints: turnActions(next) };
  if (isElectionTurn(next)) next = settleElectionDay(next, holdElections(next));
  next = settleGovernment(syncPresidency(finishIfDone(settleResistance(next))));
  if (next.isOver) return next;
  const opened = next.world ? openWorldTurn(next, state) : next;
  return opened.isOver ? opened : drawPresidentialCard(drawTurnCard(opened));
}
