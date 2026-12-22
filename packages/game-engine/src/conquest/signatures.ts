import { clamp } from '../utils.js';
import { realIncome } from './economy.js';
import { applyEffect } from './effects.js';
import { logLife, updateLife } from './life.js';
import { currentGovernment } from './politics/government.js';
import { updatePolitics } from './politics/state.js';
import { botchChance, botchJob } from './paths.js';
import { reachableProvinces } from './rules.js';
import type { ConquestActionError } from './rules.js';
import { shiftSupport, stepRng, withProvince } from './support.js';
import type { ConquestEventChoice, ConquestPath, ConquestState } from './types.js';

export type TradeError =
  'path_cooldown' | 'has_record' | 'strike_running' | 'signature_cooldown' | 'max_classrooms' | 'bad_target';

/** What a trade's own action does before it is used: its sure effects and the chance it goes wrong. */
export interface SignaturePreview {
  effect: ConquestEventChoice;
  risk?: number;
}

interface Signature {
  /** Turns before it can be used again. */
  cooldown?: number;
  /** Rank it opens at, 1 unless said otherwise: a worker has none to climb. */
  minRank?: number;
  error?: (state: ConquestState, province: string) => ConquestActionError | null;
  preview: (state: ConquestState, province: string) => SignaturePreview;
  /** Everything beyond the previewed effect; without it, the effect is all there is. */
  apply?: (state: ConquestState, province: string, preview: SignaturePreview) => ConquestState;
}

/** Points a health campaign takes off a province's resting unrest, and how calm it can get. */
export const CLINIC = { calm: 2, lowest: 5 } as const;

const CLINIC_VISIT: ConquestEventChoice = { funds: -6, renown: 2, support: 2 };
/** In a war both sides look after the doctor. */
const FIELD_HOSPITAL: ConquestEventChoice = { renown: 2, support: 3, security: 4 };

export const MAX_CLASSROOMS_PER_PROVINCE = 2;
/** Support each study centre brings its founder's party every turn, less where the party is already strong. */
const CLASSROOM_SUPPORT = 0.5;
const SATURATED_SUPPORT = 50;
const LEAST_FOOTING = 0.25;

const STRIKE_CALL = { renown: 2, unrest: 4 } as const satisfies ConquestEventChoice;
const STRIKE_TURN = { funds: -3, support: 1, unrest: 5 } as const satisfies ConquestEventChoice;
const STRIKE_GOVERNOR_LOSS = 2;
const STRIKE_BROKEN: ConquestEventChoice = { renown: -6, support: -3 };
const STRIKE_RISK_PER_TURN = 0.18;
const STRIKE_RANK_RELIEF = 0.04;
/** Turns after which holding out wins nothing more. */
const LONGEST_STRIKE = 4;

const EXPOSE_LOSS = 3;
const EXPOSE_WEAR = 0.4;

const FLOP_RISK = 0.45;
const FLOP_RANK_RELIEF = 0.04;
const VIRAL: ConquestEventChoice = { renown: 6, support: 2, momentum: 1, nation: { support: 0.3 } };
const CANCELLED: ConquestEventChoice = { renown: -8, support: -2, momentum: -1, nation: { support: -0.4 } };

/** Neighbours keep a closed plant running: work for the province, and a little for the country. */
const RECOVERED_FACTORY: ConquestEventChoice = {
  funds: -8,
  renown: 2,
  support: 3,
  unrest: -5,
  nation: { unemployment: -0.3 },
};
/** What the shops of a territory pay, and what it stirs up. */
const PROTECTION = { funds: 9, fundsPerRank: 3, support: -2, unrest: 3, heat: 10 } as const;

const countClassrooms = (classrooms: Record<string, number>) =>
  Object.values(classrooms).reduce((sum, count) => sum + count, 0);

export function strikeTurns({ life, turn }: ConquestState): number {
  return life?.strike ? turn - life.strike.since : 0;
}

/** Chance that a strike breaks this turn: longer ones tire, and a trusted leader holds them together. */
export function strikeRisk(state: ConquestState): number {
  const relief = state.player.rank * STRIKE_RANK_RELIEF;
  return clamp((strikeTurns(state) + 1) * STRIKE_RISK_PER_TURN - relief, 0, 0.9);
}

/** Anger the strike has put on the streets: it goes home when the strike ends, won or lost. */
const strikeUnrest = (state: ConquestState): number =>
  STRIKE_CALL.unrest + STRIKE_TURN.unrest * strikeTurns(state);

/** What the employers sign today: more for every turn the strike held. */
function settlement(state: ConquestState): ConquestEventChoice {
  const held = Math.min(LONGEST_STRIKE, strikeTurns(state));
  return {
    funds: realIncome(state, held * (5 + state.player.rank)),
    renown: held * 2,
    support: held,
    unrest: -strikeUnrest(state) - held,
  };
}

function toggleStrike(state: ConquestState, province: string, { effect }: SignaturePreview): ConquestState {
  const step = state.life?.strike ? 'lifted' : 'called';
  const strike = step === 'called' ? { province, since: state.turn } : null;
  return logLife(updateLife(applyEffect(state, province, effect), { strike }), {
    kind: 'strike',
    province,
    step,
  });
}

/** The story costs the governor votes, and wears down the national government when it is the same party. */
function publishStory(state: ConquestState, province: string, { effect }: SignaturePreview): ConquestState {
  const { governor } = state.provinces[province]!;
  const loss = EXPOSE_LOSS + Math.ceil(state.player.rank / 2);
  const told = withProvince(applyEffect(state, province, effect), province, (p) => ({
    support: shiftSupport(p.support, governor, -loss),
  }));
  const logged = logLife(told, { kind: 'expose', province });
  if (!state.politics || currentGovernment(state)?.party !== governor) return logged;
  const { wear } = state.politics;
  return updatePolitics(logged, { wear: { ...wear, [governor]: (wear[governor] ?? 0) + EXPOSE_WEAR } });
}

function goLive(state: ConquestState, province: string, { risk = 0 }: SignaturePreview): ConquestState {
  const [rng, next] = stepRng(state);
  const viral = rng() >= risk;
  return logLife(applyEffect(next, province, viral ? VIRAL : CANCELLED), { kind: 'stream', viral });
}

function collectProtection(
  state: ConquestState,
  province: string,
  { effect, risk = 0 }: SignaturePreview,
): ConquestState {
  const [rng, next] = stepRng(state);
  return rng() < risk ? botchJob(next) : applyEffect(next, province, effect);
}

export const SIGNATURES: Partial<Record<ConquestPath, Signature>> = {
  worker: {
    cooldown: 4,
    minRank: 0,
    preview: () => ({ effect: RECOVERED_FACTORY }),
  },
  doctor: {
    preview: ({ player, warMode }) => ({
      effect: { ...(warMode ? FIELD_HOSPITAL : CLINIC_VISIT), unrest: -4 - player.rank },
    }),
    apply: (state, province, { effect }) =>
      withProvince(applyEffect(state, province, effect), province, (p) => ({
        baseUnrest: Math.min(p.baseUnrest, Math.max(CLINIC.lowest, p.baseUnrest - CLINIC.calm)),
      })),
  },
  teacher: {
    error: ({ life, player }, province) => {
      const { classrooms = {} } = life ?? {};
      const isFull = (classrooms[province] ?? 0) >= MAX_CLASSROOMS_PER_PROVINCE;
      return isFull || countClassrooms(classrooms) >= player.rank ? 'max_classrooms' : null;
    },
    preview: () => ({ effect: { funds: -10, renown: 1 } }),
    apply: (state, province, { effect }) => {
      const { classrooms } = state.life!;
      return updateLife(applyEffect(state, province, effect), {
        classrooms: { ...classrooms, [province]: (classrooms[province] ?? 0) + 1 },
      });
    },
  },
  union: {
    error: ({ life }, province) =>
      life?.strike && life.strike.province !== province ? 'strike_running' : null,
    preview: (state) =>
      state.life?.strike ? { effect: settlement(state) } : { effect: STRIKE_CALL, risk: strikeRisk(state) },
    apply: toggleStrike,
  },
  journalist: {
    error: ({ provinces, player }, province) => {
      const { governor } = provinces[province]!;
      return governor === player.party || player.allies.includes(governor) ? 'bad_target' : null;
    },
    preview: () => ({ effect: { renown: 3, security: -8 } }),
    apply: publishStory,
  },
  athlete: {
    cooldown: 4,
    preview: (state) => {
      const { rank } = state.player;
      return {
        effect: {
          funds: realIncome(state, 4 * rank),
          renown: 1,
          support: 1 + Math.ceil(rank / 2),
          unrest: -5,
        },
      };
    },
  },
  influencer: {
    preview: ({ player }) => ({ effect: VIRAL, risk: FLOP_RISK - player.rank * FLOP_RANK_RELIEF }),
    apply: goLive,
  },
  criminal: {
    cooldown: 3,
    preview: (state) => {
      const { funds, fundsPerRank, ...stir } = PROTECTION;
      const collected = realIncome(state, funds + fundsPerRank * state.player.rank);
      return { effect: { funds: collected, ...stir }, risk: botchChance(state.player) };
    },
    apply: collectProtection,
  },
};

/** Whether the player's rank already opens the action of their trade. */
export function hasSignature({ player }: Pick<ConquestState, 'player'>): boolean {
  const signature = SIGNATURES[player.path];
  return !!signature && player.rank >= (signature.minRank ?? 1);
}

export function signatureError(state: ConquestState, province: string): ConquestActionError | null {
  const { life, player, turn } = state;
  const signature = SIGNATURES[player.path];
  if (!signature || !life) return 'needs_path';
  if (!hasSignature(state)) return 'needs_rank';
  const isLifting = life.strike?.province === province;
  if (!isLifting && !reachableProvinces(state).includes(province)) return 'out_of_reach';
  if (turn < life.signatureReadyAt) return 'signature_cooldown';
  const { funds = 0 } = signature.preview(state, province).effect;
  return signature.error?.(state, province) ?? (player.funds + funds < 0 ? 'needs_funds' : null);
}

/** Uses the action only this trade has in a province. */
export function applySignature(state: ConquestState, province: string): ConquestState {
  const { cooldown = 0, preview, apply } = SIGNATURES[state.player.path]!;
  const ready = cooldown ? updateLife(state, { signatureReadyAt: state.turn + cooldown }) : state;
  const planned = preview(state, province);
  return apply ? apply(ready, province, planned) : applyEffect(ready, province, planned.effect);
}

/** Students grow up: each study centre brings its founder's party votes, whatever they do for a living now. */
function runClassrooms(state: ConquestState): ConquestState {
  const { party } = state.player;
  const classrooms = Object.entries(state.life?.classrooms ?? {});
  if (!party || !classrooms.length) return state;
  return classrooms.reduce(
    (next, [id, count]) =>
      withProvince(next, id, (p) => {
        const footing = Math.max(LEAST_FOOTING, 1 - p.support[party] / SATURATED_SUPPORT);
        return { support: shiftSupport(p.support, party, count * CLASSROOM_SUPPORT * footing) };
      }),
    state,
  );
}

/** A turn on strike: the street heats up, the governor pays for it, and the strikers may give in. */
function runStrike(state: ConquestState): ConquestState {
  const strike = state.life?.strike;
  if (!strike) return state;
  const { province } = strike;
  const { force, governor } = state.provinces[province]!;
  const end = (ended: ConquestState) =>
    logLife(updateLife(ended, { strike: null }), { kind: 'strike', province, step: 'broken' });
  if (force !== 'state') return end(state);
  const [rng, next] = stepRng(state);
  const isBroke = state.player.funds < -STRIKE_TURN.funds;
  if (isBroke || rng() < strikeRisk(state))
    return end(applyEffect(next, province, { ...STRIKE_BROKEN, unrest: -strikeUnrest(state) }));
  const held = applyEffect(next, province, STRIKE_TURN);
  if (governor === state.player.party) return held;
  return withProvince(held, province, (p) => ({
    support: shiftSupport(p.support, governor, -STRIKE_GOVERNOR_LOSS),
  }));
}

/** What the player's trades keep doing on their own every turn. */
export function runLife(state: ConquestState): ConquestState {
  return state.life ? runStrike(runClassrooms(state)) : state;
}
