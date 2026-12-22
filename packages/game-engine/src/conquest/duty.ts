import { clamp } from '../utils.js';
import { realIncome } from './economy.js';
import { PROMOTION_CHANCE, pathCommandedProvinces, shiftCareer } from './paths.js';
import type { ConquestActionError } from './rules.js';
import { shiftSupport, stepRng, withProvince } from './support.js';
import type { ConquestEventChoice, ConquestState } from './types.js';

export type DutyPath = 'military' | 'police';

/** Peacetime service of the officers in command: relief work for the army, prevention for the police. */
export const PUBLIC_DUTY: Record<DutyPath, ConquestEventChoice> = {
  military: { funds: 4, renown: 1, support: 2, unrest: -4 },
  police: { funds: 4, renown: 2, support: 2, unrest: -7 },
};

const isDutyPath = (path: string): path is DutyPath => path in PUBLIC_DUTY;

export function publicDutyError(state: ConquestState, province: string): ConquestActionError | null {
  if (!isDutyPath(state.player.path)) return 'needs_path';
  if (state.warMode) return 'war_duty';
  const area = pathCommandedProvinces(state);
  if (!area.length) return 'needs_command_rank';
  return area.includes(province) ? null : 'outside_command';
}

/** Serves in a province: it calms down, thanks the officer's party, and may earn a promotion. */
export function applyPublicDuty(state: ConquestState, province: string): ConquestState {
  const path = state.player.path as DutyPath;
  const { funds = 0, unrest = 0, support = 0, ...career } = PUBLIC_DUTY[path];
  const [rng, next] = stepRng(state);
  const { party } = state.player;
  const served = withProvince(next, province, (p) => ({
    unrest: clamp(p.unrest + unrest, 0, 100),
    ...(party && { support: shiftSupport(p.support, party, support) }),
  }));
  const promoted = rng() < (PROMOTION_CHANCE[path] ?? 0) ? 1 : 0;
  return {
    ...served,
    player: shiftCareer(served.player, { ...career, funds: realIncome(state, funds), rank: promoted }),
  };
}
