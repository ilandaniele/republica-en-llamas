import { AI_PARTIES, COSTS, MAX_ALLIES, PLAYER_PARTY_COLORS, RENOWN_REQUIRED } from './constants.js';
import { nextOffice } from './elections.js';
import { canChooseEventOption } from './events.js';
import { presidentialDecisionError } from './presidency.js';
import { civilWarStrongholds, commandedProvinces, troopCommandLimit } from './war.js';
import type { AiPartyId } from './constants.js';
import type { ConquestAction, ConquestState } from './types.js';

export type ConquestActionError =
  | 'game_over'
  | 'event_pending'
  | 'no_event'
  | 'no_action_points'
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
  | 'not_active'
  | 'war_disabled'
  | 'not_commanded'
  | 'not_adjacent'
  | 'bad_amount'
  | 'no_presidency'
  | 'bad_decision'
  | 'no_stronghold';

export const MAX_PARTY_NAME = 24;

/** Provinces where the player can do local politics: home and its neighbours, or all of them nationally. */
export function reachableProvinces(state: ConquestState): string[] {
  const { office, candidacy, home } = state.player;
  if (office === 'presidente' || candidacy === 'presidente') return Object.keys(state.provinces);
  return [home, ...state.provinces[home]!.adjacent];
}

function needFunds(state: ConquestState, cost: number): ConquestActionError | null {
  return state.player.funds < cost ? 'needs_funds' : null;
}

/** Only established parties can be joined, not one drawn over a slot (a founded party or the 1982 junta). */
function joinError(state: ConquestState, party: AiPartyId): ConquestActionError | null {
  return AI_PARTIES.includes(party) && !state.customParties?.[party] ? null : 'bad_party';
}

function partyError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  const { party, allies } = state.player;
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
      if (!party) return 'needs_party';
      if (!AI_PARTIES.includes(action.party) || action.party === party || allies.includes(action.party))
        return 'bad_party';
      if (allies.length >= MAX_ALLIES) return 'bad_party';
      return needFunds(state, COSTS.alliance);
    default:
      return null;
  }
}

function campaignError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  const { party, candidacy, office, renown, status } = state.player;
  switch (action.type) {
    case 'militate':
      if (!party) return 'needs_party';
      return reachableProvinces(state).includes(action.province) ? null : 'out_of_reach';
    case 'campaign':
      if (!candidacy) return 'needs_candidacy';
      if (!reachableProvinces(state).includes(action.province)) return 'out_of_reach';
      return needFunds(state, COSTS.campaign);
    case 'run_for_office': {
      if (status !== 'active') return 'not_active';
      if (!party) return 'needs_party';
      if (candidacy) return 'already_candidate';
      const target = nextOffice(office);
      if (!target) return 'top_office';
      return renown < RENOWN_REQUIRED[target] ? 'needs_renown' : null;
    }
    default:
      return null;
  }
}

function civilWarError(state: ConquestState): ConquestActionError | null {
  if (!state.warMode) return 'war_disabled';
  if (state.player.status !== 'active') return 'not_active';
  if (!state.player.party) return 'needs_party';
  if (state.player.office === 'presidente') return 'top_office';
  return civilWarStrongholds(state).length ? null : 'no_stronghold';
}

function warError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  const commanded = commandedProvinces(state);
  switch (action.type) {
    case 'train_troops':
      if (!state.warMode) return 'war_disabled';
      if (!commanded.includes(action.province)) return 'not_commanded';
      return needFunds(state, COSTS.train);
    case 'develop_supplies':
      if (!state.warMode) return 'war_disabled';
      if (!commanded.length) return 'not_commanded';
      return needFunds(state, COSTS.supplies);
    case 'move_troops': {
      if (!state.warMode) return 'war_disabled';
      if (!commanded.includes(action.from)) return 'not_commanded';
      if (!state.provinces[action.from]!.adjacent.includes(action.to)) return 'not_adjacent';
      const available = Math.min(state.provinces[action.from]!.troops - 1, troopCommandLimit(state));
      return Number.isInteger(action.amount) && action.amount >= 1 && action.amount <= available
        ? null
        : 'bad_amount';
    }
    case 'civil_war':
      return civilWarError(state);
    default:
      return null;
  }
}

/** Why an action is not allowed right now, or null when it can be applied. */
export function conquestActionError(
  state: ConquestState,
  action: ConquestAction,
): ConquestActionError | null {
  if (state.isOver) return 'game_over';
  if (action.type === 'resolve_event') return canChooseEventOption(state, action.choice) ? null : 'no_event';
  if (action.type === 'presidential_decision') return presidentialDecisionError(state, action.decision);
  if (state.pendingEvent) return 'event_pending';
  if (state.actionPoints <= 0) return 'no_action_points';
  if (action.type === 'hire_security') return needFunds(state, COSTS.security);
  if (action.type === 'fundraise') return null;
  return partyError(state, action) ?? campaignError(state, action) ?? warError(state, action);
}
