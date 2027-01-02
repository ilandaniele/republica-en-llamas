import {
  AI_PARTIES,
  COSTS,
  MAX_ALLIES,
  MAX_PATH_RANK,
  PATH_COSTS,
  PLAYER_PARTY_COLORS,
  RENOWN_REQUIRED,
} from './constants.js';
import { commandError, defaultMarch, defaultRecruit, movableTroops, recruitError } from './command.js';
import { publicDutyError } from './duty.js';
import { nextOffice, openOffices } from './elections.js';
import { canChooseEventOption, canPassEvent } from './events.js';
import { changeTradeError } from './life.js';
import { nationalError } from './national.js';
import { workCost } from './paths.js';
import { politicsError } from './politics/actions.js';
import { ALLIANCE_TERMS, DEFAULT_TERMS, allianceCost } from './politics/pacts.js';
import { needsSection } from './politics/section.js';
import type { PoliticsActionError } from './politics/types.js';
import { voteError } from './politics/vote.js';
import { presidentialDecisionError } from './presidency.js';
import { CONQUEST_SCENARIOS } from './scenarios.js';
import { signatureError } from './signatures.js';
import type { TradeError } from './signatures.js';
import { trainingCost } from './training.js';
import { cellsError, cellsReady, disbandError } from './uprising.js';
import { voterError } from './voter.js';
import type { VoterActionError } from './voter.js';
import { civilWarStrongholds, commandedProvinces } from './war.js';
import { isHeroAbroad } from './world/abroad/state.js';
import { effortOf, isTooTired } from './world/energy.js';
import { nearestProvince } from './world/grid.js';
import type { AiPartyId } from './constants.js';
import type { ConquestAction, ConquestOffice, ConquestState, UnitType } from './types.js';

export type ConquestActionError =
  | 'game_over'
  | 'event_pending'
  | 'no_event'
  | 'no_action_points'
  | 'needs_energy'
  | 'in_jail'
  | 'has_party'
  | 'needs_party'
  | 'needs_funds'
  | 'bad_name'
  | 'bad_party'
  | 'out_of_reach'
  | 'needs_candidacy'
  | 'already_candidate'
  | 'needs_renown'
  | 'top_office'
  | 'office_closed'
  | 'not_active'
  | 'war_disabled'
  | 'not_commanded'
  | 'not_adjacent'
  | 'bad_amount'
  | 'no_presidency'
  | 'bad_decision'
  | 'no_stronghold'
  | 'bad_path'
  | 'same_path'
  | 'needs_path'
  | 'needs_rank'
  | 'max_rank'
  | 'not_president'
  | 'cooldown'
  | 'no_treasury'
  | 'no_protest'
  | 'too_calm'
  | 'siege_active'
  | 'no_siege'
  | 'army_command'
  | 'gendarmerie_command'
  | 'police_command'
  | 'rebels_need_leader'
  | 'rebels_need_base'
  | 'rebels_only'
  | 'enemy_troops'
  | 'needs_command_rank'
  | 'outside_command'
  | 'no_units'
  | 'war_duty'
  | 'field_units'
  | TradeError
  | 'cells_ready'
  | 'cells_needed'
  | 'no_cells'
  | VoterActionError
  | PoliticsActionError;

export const MAX_PARTY_NAME = 24;

/**
 * Provinces where the player can do local politics: home and its neighbours, or all of them nationally.
 * In the living world, the one they are standing in.
 */
export function reachableProvinces(state: ConquestState): string[] {
  if (state.world) return isHeroAbroad(state) ? [] : [nearestProvince(state.world.hero.cell)];
  const { office, candidacy, home } = state.player;
  if (office === 'presidente' || candidacy === 'presidente') return Object.keys(state.provinces);
  return [home, ...state.provinces[home]!.adjacent];
}

function needFunds(state: ConquestState, cost: number): ConquestActionError | null {
  return state.player.funds < cost ? 'needs_funds' : null;
}

/** Whether a party existed when the game takes place. */
export const existsIn = ({ scenarioId }: ConquestState, party: AiPartyId): boolean =>
  !scenarioId || CONQUEST_SCENARIOS[scenarioId].support[party] > 0;

/** Parties open to anyone: not one somebody founded, the 1982 junta or one from a later time. */
export const openParties = (state: ConquestState): AiPartyId[] =>
  AI_PARTIES.filter((party) => {
    const custom = state.customParties?.[party];
    return existsIn(state, party) && (!custom || !!custom.isOpen);
  });

const joinError = (state: ConquestState, party: AiPartyId): ConquestActionError | null =>
  openParties(state).includes(party) ? null : 'bad_party';

function allianceError(
  state: ConquestState,
  { party: ally, terms = DEFAULT_TERMS }: Extract<ConquestAction, { type: 'alliance' }>,
): ConquestActionError | null {
  const { party, allies } = state.player;
  if (!party) return 'needs_party';
  if (!AI_PARTIES.includes(ally) || !existsIn(state, ally)) return 'bad_party';
  if (ally === party || allies.includes(ally)) return 'bad_party';
  if (allies.length >= MAX_ALLIES || !Object.hasOwn(ALLIANCE_TERMS, terms)) return 'bad_party';
  return needFunds(state, allianceCost(state, terms));
}

function partyError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  const { party } = state.player;
  switch (action.type) {
    case 'join_party':
      return party ? 'has_party' : joinError(state, action.party);
    case 'found_party': {
      if (party) return 'has_party';
      const name = action.name.trim();
      if (!name || name.length > MAX_PARTY_NAME) return 'bad_name';
      if (!(PLAYER_PARTY_COLORS as readonly string[]).includes(action.color)) return 'bad_party';
      return needFunds(state, COSTS.foundParty);
    }
    case 'alliance':
      return allianceError(state, action);
    default:
      return null;
  }
}

function candidacyError(state: ConquestState, chosen?: ConquestOffice): ConquestActionError | null {
  const { party, candidacy, office, renown, status } = state.player;
  if (status !== 'active' || state.world?.outlaw) return 'not_active';
  if (!party) return 'needs_party';
  if (candidacy) return 'already_candidate';
  const target = chosen ?? nextOffice(office);
  if (!target || office === 'presidente') return 'top_office';
  if (!openOffices(state.player).includes(target)) return 'office_closed';
  if (needsSection(state)) return 'needs_section';
  return renown < RENOWN_REQUIRED[target] ? 'needs_renown' : null;
}

function campaignError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  const { party, candidacy } = state.player;
  switch (action.type) {
    case 'militate':
      if (!party) return 'needs_party';
      return reachableProvinces(state).includes(action.province) ? null : 'out_of_reach';
    case 'campaign':
      if (!candidacy) return 'needs_candidacy';
      if (!reachableProvinces(state).includes(action.province)) return 'out_of_reach';
      return needFunds(state, COSTS.campaign);
    case 'run_for_office':
      return candidacyError(state, action.office);
    default:
      return null;
  }
}

function workError(state: ConquestState): ConquestActionError | null {
  const { path, rank } = state.player;
  if (path === 'none') return 'needs_path';
  if (path === 'business' && rank >= MAX_PATH_RANK) return 'max_rank';
  return needFunds(state, workCost(state.player));
}

/** A province action of one trade, open from rank 1 within the player's reach. */
function tradeActionError(
  state: ConquestState,
  trade: 'business' | 'spy',
  province: string,
): ConquestActionError | null {
  const { path, rank } = state.player;
  if (path !== trade) return 'needs_path';
  if (rank < 1) return 'needs_rank';
  return reachableProvinces(state).includes(province) ? null : 'out_of_reach';
}

function pathError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  switch (action.type) {
    case 'choose_path':
      return changeTradeError(state, action.path);
    case 'work':
      return workError(state);
    case 'invest':
      return tradeActionError(state, 'business', action.province) ?? needFunds(state, PATH_COSTS.invest);
    case 'spy_on': {
      const error = tradeActionError(state, 'spy', action.province);
      if (error) return error;
      return state.provinces[action.province]!.governor === state.player.party ? 'bad_party' : null;
    }
    case 'signature':
      return signatureError(state, action.province);
    case 'public_duty':
      return publicDutyError(state, action.province);
    default:
      return null;
  }
}

/** People on strike want wages, not a war: the player settles it before calling them to arms. */
function civilWarError(state: ConquestState): ConquestActionError | null {
  if (state.player.status !== 'active') return 'not_active';
  if (!state.player.party) return 'needs_party';
  if (state.player.office === 'presidente') return 'top_office';
  if (state.life?.strike) return 'strike_running';
  if (cellsReady(state) || civilWarStrongholds(state).length) return null;
  return state.warMode ? 'no_stronghold' : 'cells_needed';
}

/** Troops are trained, in peace or war, where the player commands them, or by a popular leader arming home rebels. */
function trainError(state: ConquestState, province: string, named?: UnitType): ConquestActionError | null {
  const unit = named ?? defaultRecruit(state, province);
  if (!unit) return 'not_commanded';
  return recruitError(state, province, unit) ?? needFunds(state, trainingCost(state));
}

/** Troops march at peace too, between provinces of the same side; only war gives them enemies. */
function moveError(
  state: ConquestState,
  { from, to, amount, unit: named }: Extract<ConquestAction, { type: 'move_troops' }>,
): ConquestActionError | null {
  if (state.world) return 'field_units';
  const unit = named ?? defaultMarch(state, from);
  if (!unit) return 'not_commanded';
  const error = commandError(state, from, unit);
  if (error) return error;
  const { adjacent, units } = state.provinces[from]!;
  if (!adjacent.includes(to)) return 'not_adjacent';
  if (!units?.[unit]) return 'no_units';
  return Number.isInteger(amount) && amount >= 1 && amount <= movableTroops(state, from, unit)
    ? null
    : 'bad_amount';
}

function warError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  switch (action.type) {
    case 'train_troops':
      return trainError(state, action.province, action.unit);
    case 'develop_supplies':
      if (!state.warMode) return 'war_disabled';
      if (!commandedProvinces(state).length) return 'not_commanded';
      return needFunds(state, COSTS.supplies);
    case 'move_troops':
      return moveError(state, action);
    case 'organize_cell':
      return cellsError(state);
    case 'disband_cells':
      return disbandError(state);
    case 'civil_war':
      return civilWarError(state);
    default:
      return null;
  }
}

function careerError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  return voterError(state, action) ?? partyError(state, action) ?? campaignError(state, action);
}

const hasOpenCard = ({ pendingEvent, world }: ConquestState): boolean =>
  !!pendingEvent || !!world?.cards.length;

/** Jobs and marches that nobody attends from another country. */
const HOME_ONLY: readonly ConquestAction['type'][] = ['work', 'march', 'volunteer'];

/** Why an action is not allowed right now, or null when it can be applied. */
export function conquestActionError(
  state: ConquestState,
  action: ConquestAction,
): ConquestActionError | null {
  if (state.isOver) return 'game_over';
  if (action.type === 'resolve_event') return canChooseEventOption(state, action.choice) ? null : 'no_event';
  if (action.type === 'pass_event') return canPassEvent(state) ? null : 'no_event';
  if (action.type === 'presidential_decision') return presidentialDecisionError(state, action.decision);
  if (hasOpenCard(state)) return 'event_pending';
  if (isHeroAbroad(state) && HOME_ONLY.includes(action.type)) return 'out_of_reach';
  if (action.type === 'cast_vote') return voteError(state, action.ballot);
  if (state.world?.jail) return 'in_jail';
  if (state.actionPoints <= 0) return 'no_action_points';
  if (isTooTired(state, effortOf(state, action))) return 'needs_energy';
  if (action.type === 'hire_security') return needFunds(state, COSTS.security);
  if (action.type === 'fundraise') return null;
  return (
    careerError(state, action) ??
    pathError(state, action) ??
    nationalError(state, action) ??
    politicsError(state, action) ??
    warError(state, action)
  );
}
