import { clamp, createRng } from '../utils.js';
import { CONQUEST_PARTIES } from './constants.js';
import type { ConquestPartyId, ConquestProvince, ConquestState } from './types.js';

type Support = Record<ConquestPartyId, number>;

const round1 = (value: number) => Math.round(value * 10) / 10;

/** Fresh generator for one engine step; the step counter keeps saved games replayable. */
export function stepRng<S extends Pick<ConquestState, 'seed' | 'rngStep'>>(state: S): [() => number, S] {
  const seed = (Math.imul(state.seed, 31) + Math.imul(state.rngStep + 1, 0x9e3779b1)) >>> 0;
  return [createRng(seed), { ...state, rngStep: state.rngStep + 1 }];
}

export function rollBetween(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Raises or lowers one party and rescales the rest so shares still add up to 100. */
export function shiftSupport(support: Support, party: ConquestPartyId, delta: number): Support {
  const target = clamp(support[party] + delta, 0, 90);
  const othersTotal = 100 - support[party];
  const remaining = 100 - target;
  const next = {} as Support;
  for (const id of CONQUEST_PARTIES) {
    if (id === party) next[id] = round1(target);
    else next[id] = round1(othersTotal > 0 ? (support[id] * remaining) / othersTotal : 0);
  }
  const largest = supportLeader(next, [party]);
  const drift = CONQUEST_PARTIES.reduce((sum, id) => sum + next[id], 0) - 100;
  next[largest] = round1(next[largest] - drift);
  return next;
}

export function supportLeader(support: Support, exclude: readonly ConquestPartyId[] = []): ConquestPartyId {
  return CONQUEST_PARTIES.filter((party) => !exclude.includes(party)).reduce((best, party) =>
    support[party] > support[best] ? party : best,
  );
}

/** Player's vote share in a district: own party (scaled by nomination pull) plus half of each ally. */
export function candidateShare(
  support: Support,
  party: ConquestPartyId,
  allies: readonly ConquestPartyId[],
  pull = 1,
): number {
  return support[party] * pull + allies.reduce((sum, ally) => sum + support[ally] / 2, 0);
}

export function rivalShare(
  support: Support,
  party: ConquestPartyId,
  allies: readonly ConquestPartyId[],
): number {
  return support[supportLeader(support, [party, ...allies])];
}

/** Moves the unrest of every state-held province and the player's party support everywhere. */
export function shiftEverywhere(
  state: ConquestState,
  { unrest = 0, support = 0 }: { unrest?: number; support?: number },
): ConquestState {
  const { party } = state.player;
  if (!unrest && !(support && party)) return state;
  const provinces = Object.fromEntries(
    Object.entries(state.provinces).map(([id, p]) => [
      id,
      {
        ...p,
        unrest: p.force === 'state' ? clamp(p.unrest + unrest, 0, 100) : p.unrest,
        support: support && party ? shiftSupport(p.support, party, support) : p.support,
      },
    ]),
  );
  return { ...state, provinces };
}

/** Mean of a figure over the provinces still under state control, weighted by their voters. */
export function nationalShare(
  state: Pick<ConquestState, 'provinces'>,
  value: (province: ConquestProvince) => number,
): number {
  const voting = Object.values(state.provinces).filter((p) => p.force === 'state');
  const voters = voting.reduce((sum, p) => sum + p.weight, 0) || 1;
  return voting.reduce((sum, p) => sum + value(p) * p.weight, 0) / voters;
}

export function withProvince(
  state: ConquestState,
  id: string,
  update: (province: ConquestProvince) => Partial<ConquestProvince>,
): ConquestState {
  const province = state.provinces[id]!;
  return { ...state, provinces: { ...state.provinces, [id]: { ...province, ...update(province) } } };
}
