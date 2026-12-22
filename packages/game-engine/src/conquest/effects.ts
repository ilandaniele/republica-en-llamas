import { clamp } from '../utils.js';
import { shiftNation } from './economy.js';
import { shiftCareer } from './paths.js';
import { gainMomentum } from './politics/state.js';
import { shiftSupport, withProvince } from './support.js';
import type { ConquestEventChoice, ConquestState } from './types.js';

/** Applies a whole effect at once: the player, one province, the campaign and the country. */
export function applyEffect(
  state: ConquestState,
  province: string,
  effect: ConquestEventChoice,
): ConquestState {
  const { party } = state.player;
  const { unrest = 0, support = 0, momentum, nation, ...career } = effect;
  const local = withProvince({ ...state, player: shiftCareer(state.player, career) }, province, (p) => ({
    unrest: clamp(p.unrest + unrest, 0, 100),
    support: support && party ? shiftSupport(p.support, party, support) : p.support,
  }));
  const campaigned = momentum ? gainMomentum(local, momentum) : local;
  return nation ? shiftNation(campaigned, nation) : campaigned;
}
