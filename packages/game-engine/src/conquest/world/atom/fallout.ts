import { clamp } from '../../../utils.js';
import { shiftNation } from '../../economy.js';
import { stepRng, withProvince } from '../../support.js';
import type { ConquestState, NationalEffect } from '../../types.js';
import { cellDistance, nearestProvince } from '../grid.js';
import { logWorld } from '../state.js';
import { hasTech } from '../tech.js';
import { LETHAL_DOSE, atomOf, shiftAtom, updateAtom, winterOf } from './state.js';
import type { WinterStage } from './state.js';
import { perish } from './strike.js';

const FALLOUT_LEFT = 0.82;
const CLEAN = 5;
const DOSE_SHARE = 0.18;
const RELIEF = 0.4;
const HEALING = { plain: -3, medicine: -8 } as const;
const SOOT_FALL = 1.5;

/** Radiation the player takes in a turn where they stand. */
export function doseHere(state: ConquestState): number {
  const { fallout, refuge } = atomOf(state);
  const { cell } = state.world!.hero;
  const level = fallout[nearestProvince(cell)] ?? 0;
  const isHome = refuge !== null && cellDistance(refuge, cell) <= 1;
  return Math.round(
    level * DOSE_SHARE * (hasTech(state, 'radiation_medicine') ? RELIEF : 1) * (isHome ? RELIEF : 1),
  );
}

/** The ash settles little by little; whoever stays among it gets sick. */
export function runFallout(state: ConquestState): ConquestState {
  const { fallout } = atomOf(state);
  const taken = doseHere(state);
  const angry = Object.entries(fallout).reduce(
    (next, [id, level]) =>
      withProvince(next, id, ({ unrest }) => ({ unrest: clamp(unrest + level / 20, 0, 100) })),
    state,
  );
  const settled = Object.fromEntries(
    Object.entries(fallout)
      .map(([id, level]): [string, number] => [id, Math.round(level * FALLOUT_LEFT)])
      .filter(([, level]) => level >= CLEAN),
  );
  const healing = hasTech(state, 'radiation_medicine') ? HEALING.medicine : HEALING.plain;
  const felt = shiftAtom(updateAtom(angry, { fallout: settled }), { dose: taken });
  if (atomOf(felt).dose >= LETHAL_DOSE) return perish(felt, 'irradiated');
  return taken ? felt : shiftAtom(felt, { dose: healing });
}

/** What each stage of the winter does to the country every turn. */
const HARDSHIP: Record<WinterStage, NationalEffect> = {
  0: {},
  1: { inflation: 0.8, dollar: 0.5, unrest: 0.5 },
  2: { inflation: 2.5, dollar: 1, unemployment: 0.4, unrest: 2, approval: -1, reserves: -1 },
  3: { inflation: 5, dollar: 2, unemployment: 0.8, unrest: 4, approval: -2, reserves: -2 },
};
const CROPS_RELIEF = 0.5;

/** Crops that grow in the dark take half the blow. */
function hardship(state: ConquestState, stage: WinterStage): NationalEffect {
  if (!hasTech(state, 'winter_crops')) return HARDSHIP[stage];
  return Object.fromEntries(
    Object.entries(HARDSHIP[stage]).map(([key, value]) => [key, value * CROPS_RELIEF]),
  );
}

/** Thousands dying of cold and hunger in the world each turn. */
const TOLL: Record<WinterStage, number> = { 0: 0, 1: 60, 2: 2500, 3: 16000 };
const POOR = 6;
const HUNGER_CHANCE = 0.18;

/** In the worst of it, whoever has nothing put by may not see the next turn. */
export const isStarving = (state: ConquestState): boolean =>
  winterOf(atomOf(state)) === 3 && state.player.office === 'civilian' && state.player.funds < POOR;

/** Soot hides the sun: harvests fail first, then everything else. */
export function runWinter(state: ConquestState): ConquestState {
  const { soot, dead } = atomOf(state);
  if (!soot) return state;
  const stage = winterOf({ soot });
  const cleared = updateAtom(state, {
    soot: Math.max(0, soot - SOOT_FALL),
    dead: dead + TOLL[stage],
  });
  const isOver = stage > 0 && winterOf(atomOf(cleared)) === 0;
  const lived = shiftNation(isOver ? logWorld(cleared, 'winter_over') : cleared, hardship(state, stage));
  if (!isStarving(state)) return lived;
  const [rng, rolled] = stepRng(lived);
  return rng() < HUNGER_CHANCE ? perish(rolled, 'starved') : rolled;
}
