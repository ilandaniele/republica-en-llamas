import { applyCapital, capitalError } from './capital.js';
import { applyMeasure, measureError } from './measures.js';
import { applyPoliticsAction } from './politics/actions.js';
import { applyProtest, protestError } from './protests.js';
import type { ConquestActionError } from './rules.js';
import { applySiege, siegeError } from './siege.js';
import type { ConquestAction, ConquestState } from './types.js';

/** Why an action on the economy or the streets is not allowed, or null. */
export function nationalError(state: ConquestState, action: ConquestAction): ConquestActionError | null {
  switch (action.type) {
    case 'economic_measure':
      return measureError(state, action.measure);
    case 'move_capital':
      return capitalError(state, action.move);
    case 'state_of_siege':
      return siegeError(state, action.active);
    case 'handle_protest':
      return protestError(state, action.province, action.method, action.unit);
    default:
      return null;
  }
}

export function applyNationalAction(state: ConquestState, action: ConquestAction): ConquestState {
  switch (action.type) {
    case 'economic_measure':
      return applyMeasure(state, action.measure);
    case 'move_capital':
      return applyCapital(state, action.move);
    case 'state_of_siege':
      return applySiege(state, action.active);
    case 'handle_protest':
      return applyProtest(state, action.province, action.method, action.unit);
    default:
      return applyPoliticsAction(state, action);
  }
}
