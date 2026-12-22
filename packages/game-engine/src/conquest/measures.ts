import { holdsPresidency } from './presidency.js';
import { shiftNation } from './economy.js';
import type { ConquestActionError } from './rules.js';
import type { ConquestState, EconomicMeasure, NationalEffect } from './types.js';

export interface EconomicMeasureInfo {
  /** Relief or pain felt at once. */
  now: NationalEffect;
  /** The bill, MEASURE_BILL_TURNS later, whoever governs by then. */
  later: NationalEffect;
}

export const MEASURE_BILL_TURNS = 3;
export const MEASURE_COOLDOWN = 4;
/** Public spending is refused from this deficit on: nobody lends any more. */
export const MAX_SPENDING_DEFICIT = 80;

export const ECONOMIC_MEASURES: Record<EconomicMeasure, EconomicMeasureInfo> = {
  raise_rates: {
    now: { inflation: -6, dollar: -8, unemployment: 1, approval: -2 },
    later: { unemployment: 1.2, unrest: 1 },
  },
  lower_rates: {
    now: { unemployment: -1.5, approval: 2, dollar: 6 },
    later: { inflation: 8, dollar: 3 },
  },
  raise_taxes: {
    now: { deficit: -9, approval: -4, unrest: 3, markets: -3 },
    later: { deficit: -4, unemployment: 0.8, markets: 4 },
  },
  lower_taxes: {
    now: { deficit: 8, approval: 4, unrest: -3, markets: 4 },
    later: { deficit: 4, unemployment: -0.8, inflation: 3 },
  },
  print_money: {
    now: { deficit: -8, approval: 3, unrest: -4 },
    later: { inflation: 18, dollar: 10, unrest: 3 },
  },
  currency_controls: {
    now: { dollar: -18, reserves: 8, markets: -5 },
    later: {},
  },
  subsidies: {
    now: { inflation: -3, approval: 3, unrest: -5, deficit: 7 },
    later: { inflation: 6, deficit: 4, unrest: 2 },
  },
  public_works: {
    now: { unemployment: -2, approval: 2, unrest: -2, deficit: 9 },
    later: { inflation: 3, unemployment: 0.8 },
  },
};

export const ECONOMIC_MEASURE_IDS = Object.keys(ECONOMIC_MEASURES) as EconomicMeasure[];

/** What lifting the currency controls sets free. */
export const LIFT_CONTROLS: NationalEffect = { dollar: 15, inflation: 5, markets: 10, reserves: -4 };
/** What every turn under currency controls costs. */
export const CONTROLS_UPKEEP: NationalEffect = { markets: -1, unemployment: 0.3 };

const SPENDING: readonly EconomicMeasure[] = ['subsidies', 'public_works', 'lower_taxes'];
/** Two ways to move the same thing: after either one, both wait. */
const TAXES: readonly EconomicMeasure[] = ['raise_taxes', 'lower_taxes'];

/** Turns left before a measure can be used again, 0 when it is ready. */
export function measureCooldown(state: ConquestState, measure: EconomicMeasure): number {
  return Math.max(0, (state.economy?.readyAt[measure] ?? 0) - state.turn);
}

export function measureError(state: ConquestState, measure: EconomicMeasure): ConquestActionError | null {
  if (!state.economy || !state.presidency || !holdsPresidency(state)) return 'not_president';
  if (!ECONOMIC_MEASURE_IDS.includes(measure)) return 'bad_decision';
  if (measureCooldown(state, measure) > 0) return 'cooldown';
  const broke = state.presidency.game.economic.publicDeficit >= MAX_SPENDING_DEFICIT;
  return broke && SPENDING.includes(measure) ? 'no_treasury' : null;
}

function measuresOnHold(measure: EconomicMeasure, until: number): Partial<Record<EconomicMeasure, number>> {
  const held = TAXES.includes(measure) ? TAXES : [measure];
  return Object.fromEntries(held.map((id) => [id, until]));
}

/** Takes an economic measure: its effect now, a bill for later, and a wait before using it again. */
export function applyMeasure(state: ConquestState, measure: EconomicMeasure): ConquestState {
  const economy = state.economy!;
  const { now, later } = ECONOMIC_MEASURES[measure];
  const toggles = measure === 'currency_controls';
  const lifting = toggles && economy.controls;
  const bill = Object.keys(later).length ? [{ measure, due: state.turn + MEASURE_BILL_TURNS }] : [];
  const taken: ConquestState = {
    ...state,
    economy: {
      ...economy,
      controls: toggles ? !economy.controls : economy.controls,
      readyAt: { ...economy.readyAt, ...measuresOnHold(measure, state.turn + MEASURE_COOLDOWN) },
      bills: [...economy.bills, ...bill],
    },
    log: [...state.log, { turn: state.turn, kind: lifting ? 'controls_lifted' : 'measure', measure }],
  };
  return shiftNation(taken, lifting ? LIFT_CONTROLS : now);
}

/** End of turn: the bills of past measures fall due and currency controls keep wearing the country down. */
export function settleMeasures(state: ConquestState): ConquestState {
  const { economy } = state;
  if (!economy) return state;
  const due = economy.bills.filter((bill) => bill.due <= state.turn);
  const settled: ConquestState = {
    ...state,
    economy: { ...economy, bills: economy.bills.filter((bill) => bill.due > state.turn) },
    log: [...state.log, ...due.map(({ measure }) => ({ turn: state.turn, kind: 'bill' as const, measure }))],
  };
  const paid = due.reduce(
    (next, { measure }) => shiftNation(next, ECONOMIC_MEASURES[measure].later),
    settled,
  );
  return economy.controls ? shiftNation(paid, CONTROLS_UPKEEP) : paid;
}
