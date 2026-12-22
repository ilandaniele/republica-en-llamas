import { DIFFICULTY_PRESETS, HISTORICAL_SCENARIOS } from '../constants.js';
import type { ScenarioId } from '../types.js';
import { clamp } from '../utils.js';
import { REBELLION_UNREST } from './constants.js';
import { shiftEverywhere, stepRng } from './support.js';
import type { ConquestEconomy, ConquestState, EconomyIndicators, NationalEffect } from './types.js';

/** Economic stress, 0 to 100, from which the economy counts as out of control. */
export const RUNAWAY_STRESS = 72;
/** How far past its era's opening stress an economy must fall to count as out of control. */
export const RUNAWAY_WORSENING = 10;
/** Most unrest pressure a wrecked economy adds everywhere. */
const MAX_ECONOMIC_PRESSURE = 18;
/** Inflation up to this level leaves wages whole; above it they lose value, down to MIN_PURCHASING_POWER. */
const HARMLESS_INFLATION = 40;
const MIN_PURCHASING_POWER = 0.6;

const DRIFT_RATE = 0.15;
const SHOCK_CHANCE = 0.06;
const SHOCKS = {
  run: { dollar: 18, inflation: 10 },
  relief: { dollar: -12, inflation: -5 },
} as const satisfies Record<string, NationalEffect>;

const LIMITS: Record<keyof EconomyIndicators, readonly [number, number]> = {
  inflation: [-20, 200],
  dollar: [0, 100],
  unemployment: [2, 40],
};

const tenths = (value: number) => Math.round(value * 10) / 10;
const bounded = (key: keyof EconomyIndicators, value: number) => tenths(clamp(value, ...LIMITS[key]));

/** Approximate jobless rate behind a growth figure; the classic game has no unemployment of its own. */
const unemploymentAt = (gdpGrowth: number) => 9 - gdpGrowth;

/** Where an era's economy opens: the classic scenario's own figures, or today's in a free career. */
function openingIndicators(scenarioId?: ScenarioId): EconomyIndicators {
  const era = scenarioId ? HISTORICAL_SCENARIOS[scenarioId] : DIFFICULTY_PRESETS['normal']!;
  return {
    inflation: era.inflation,
    dollar: 100 - era.currencyStrength,
    unemployment: bounded('unemployment', unemploymentAt(era.gdpGrowth)),
  };
}

export function startingEconomy(scenarioId?: ScenarioId): ConquestEconomy {
  return { ...openingIndicators(scenarioId), controls: false, readyAt: {}, bills: [] };
}

/** Fills the economy that saves from before it existed do not have. */
export function withEconomyDefaults(state: ConquestState): ConquestState {
  return { ...state, economy: { ...startingEconomy(state.scenarioId), ...state.economy } };
}

/**
 * The national economy everyone lives in, or null in online matches from before it was shared.
 * While the player is president inflation and the dollar come from the classic government, the only
 * source of truth.
 */
export function nationalEconomy(
  state: Pick<ConquestState, 'economy' | 'presidency'>,
): ConquestEconomy | null {
  const { economy, presidency } = state;
  if (!economy || !presidency) return economy ?? null;
  const { inflation, currencyStrength } = presidency.game.economic;
  return {
    ...economy,
    inflation: bounded('inflation', inflation),
    dollar: bounded('dollar', 100 - currencyStrength),
  };
}

function shiftGovernment(state: ConquestState, effect: NationalEffect): ConquestState {
  const { game } = state.presidency!;
  const { political, economic } = game;
  const percent = (value: number, delta = 0) => clamp(value + delta, 0, 100);
  return {
    ...state,
    presidency: {
      ...state.presidency!,
      game: {
        ...game,
        political: { ...political, popularity: percent(political.popularity, effect.approval) },
        economic: {
          ...economic,
          inflation: clamp(economic.inflation + (effect.inflation ?? 0), ...LIMITS.inflation),
          currencyStrength: percent(economic.currencyStrength, -(effect.dollar ?? 0)),
          publicDeficit: percent(economic.publicDeficit, effect.deficit),
          marketConfidence: percent(economic.marketConfidence, effect.markets),
          foreignReserves: percent(economic.foreignReserves, effect.reserves),
        },
      },
    },
  };
}

/** Moves the country: the economy, the government's own figures while president, and every province. */
export function shiftNation(state: ConquestState, effect: NationalEffect): ConquestState {
  const { economy } = state;
  if (!economy) return state;
  const governed = state.presidency ? shiftGovernment(state, effect) : state;
  const shifted: ConquestState = {
    ...governed,
    economy: {
      ...economy,
      inflation: bounded('inflation', economy.inflation + (effect.inflation ?? 0)),
      dollar: bounded('dollar', economy.dollar + (effect.dollar ?? 0)),
      unemployment: bounded('unemployment', economy.unemployment + (effect.unemployment ?? 0)),
    },
  };
  return shiftEverywhere(shifted, effect);
}

/** How badly the economy is doing, 0 to 100: half inflation, a quarter the dollar, a quarter jobs. */
export function economicStress({ inflation, dollar, unemployment }: EconomyIndicators): number {
  const prices = clamp((inflation - 20) / 1.3, 0, 100);
  const currency = clamp((dollar - 50) * 2, 0, 100);
  const jobs = clamp((unemployment - 8) * 5, 0, 100);
  return prices / 2 + currency / 4 + jobs / 4;
}

/** The stress the country lives under today, 0 where there is no national economy. */
export function countryStress(state: Pick<ConquestState, 'economy' | 'presidency'>): number {
  const economy = nationalEconomy(state);
  return economy ? economicStress(economy) : 0;
}

/**
 * Stress added since the game began. What an era opened with is already priced into its starting
 * unrest, so only this part heats the provinces or brings war closer.
 */
function economicWorsening(state: ConquestState): number {
  const economy = nationalEconomy(state);
  if (!economy) return 0;
  return Math.max(0, economicStress(economy) - economicStress(openingIndicators(state.scenarioId)));
}

/** True when the economy is in ruins and it got there during this game. */
export function isRunawayEconomy(state: ConquestState): boolean {
  const economy = nationalEconomy(state);
  return (
    !!economy && economicStress(economy) >= RUNAWAY_STRESS && economicWorsening(state) >= RUNAWAY_WORSENING
  );
}

/** Unrest a worsening economy adds to every province's resting point. */
export function economicPressure(state: ConquestState): number {
  return (economicWorsening(state) / 100) * MAX_ECONOMIC_PRESSURE;
}

/** Share of its face value that income keeps after inflation, 1 with stable prices. */
export function purchasingPower(state: ConquestState): number {
  const economy = nationalEconomy(state);
  if (!economy) return 1;
  return clamp(1 - (economy.inflation - HARMLESS_INFLATION) / 200, MIN_PURCHASING_POWER, 1);
}

/** What an income is worth today, in whole funds. */
export function realIncome(state: ConquestState, amount: number): number {
  return Math.round(amount * purchasingPower(state));
}

/** Provinces hot enough to hurt the economy: riots in the street, or out of the state's hands. */
function brokenProvinces(state: ConquestState): number {
  return Object.values(state.provinces).filter((p) => p.unrest >= REBELLION_UNREST || p.force !== 'state')
    .length;
}

/** Where jobs, prices and the dollar are heading given the era, the unrest and the war. */
function targets(state: ConquestState, now: EconomyIndicators): EconomyIndicators {
  const era = openingIndicators(state.scenarioId);
  const today = openingIndicators();
  const base = (key: keyof EconomyIndicators) => (era[key] + today[key]) / 2;
  const broken = brokenProvinces(state);
  const war = state.warMode ? 1 : 0;
  const growth = state.presidency?.game.economic.gdpGrowth;
  return {
    inflation: base('inflation') + (now.dollar - base('dollar')) + broken * 1.5 + war * 15,
    dollar: base('dollar') + (now.inflation - base('inflation')) * 0.15 + broken * 1.5 + war * 10,
    unemployment:
      (growth === undefined ? base('unemployment') : unemploymentAt(growth)) +
      broken * 0.3 +
      Math.max(0, now.inflation - 60) * 0.05 +
      war * 3,
  };
}

/** A run on the currency or a spell of good news, seeded; the classic game brings its own while president. */
function rollShock(state: ConquestState, roll: number): ConquestState {
  if (state.presidency || roll >= SHOCK_CHANCE * 2) return state;
  const shock = roll < SHOCK_CHANCE ? 'run' : 'relief';
  const shaken = shiftNation(state, SHOCKS[shock]);
  return { ...shaken, log: [...shaken.log, { turn: state.turn, kind: 'economy', shock }] };
}

/**
 * One turn of the economy: it drifts toward where the era, the unrest and the war push it, with
 * seeded noise and rare shocks. Under the player's government the classic turn already moved prices,
 * so unrest only leans on the dollar there.
 */
export function driftEconomy(state: ConquestState): ConquestState {
  const now = nationalEconomy(state);
  if (!now) return state;
  const [rng, next] = stepRng(state);
  const target = targets(state, now);
  const step = (key: keyof EconomyIndicators, noise: number) =>
    (target[key] - now[key]) * DRIFT_RATE + (rng() * 2 - 1) * noise;
  const moved: NationalEffect = {
    unemployment: step('unemployment', 0.5),
    ...(state.presidency
      ? { dollar: Math.min(3, brokenProvinces(state) * 0.3) }
      : { inflation: step('inflation', 3), dollar: step('dollar', 3) }),
  };
  return rollShock(shiftNation(next, moved), rng());
}
