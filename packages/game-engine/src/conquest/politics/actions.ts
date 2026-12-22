import type { ConquestActionError } from '../rules.js';
import type { ConquestAction, ConquestState } from '../types.js';
import { adsError, applyAds, applyRally, rallyError } from './campaign.js';
import { leaveError, leaveParty } from './leave.js';
import { nominateError, nominateGovernor } from './nominees.js';
import { breakAllianceError, breakPact } from './pacts.js';
import { applyLine, callInternal, callInternalError, lineError } from './party.js';

/** Why a political action is not allowed, or null; also null for any other kind of action. */
export function politicsError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  switch (action.type) {
    case 'rally':
      return rallyError(state, action.province);
    case 'buy_ads':
      return adsError(state);
    case 'set_line':
      return lineError(state, action.line);
    case 'call_internal':
      return callInternalError(state);
    case 'leave_party':
      return leaveError(state);
    case 'break_alliance':
      return state.politics ? breakAllianceError(state, action.party) : 'politics_off';
    case 'nominate_governor':
      return nominateError(state, action.province);
    default:
      return null;
  }
}

export function applyPoliticsAction(state: ConquestState, action: ConquestAction): ConquestState {
  switch (action.type) {
    case 'rally':
      return applyRally(state, action.province);
    case 'buy_ads':
      return applyAds(state);
    case 'set_line':
      return applyLine(state, action.line);
    case 'call_internal':
      return callInternal(state);
    case 'leave_party':
      return leaveParty(state);
    case 'break_alliance':
      return breakPact(state, action.party, 'player');
    case 'nominate_governor':
      return nominateGovernor(state, action.province);
    default:
      return state;
  }
}
