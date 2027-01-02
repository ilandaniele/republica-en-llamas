import { purchasingPower } from '../economy.js';
import type { ConquestOffice, ConquestState } from '../types.js';
import { livingCost } from '../voter.js';
import { leadsResistance } from './sides.js';
import { logWorld } from './state.js';

/** From broke to rich: how far the money in hand goes for whoever has it. */
export type Wallet = 'debt' | 'broke' | 'tight' | 'steady' | 'rich';
export const WALLETS: readonly Wallet[] = ['debt', 'broke', 'tight', 'steady', 'rich'];

/** Rent, food and appearances of every office, near what each of them pays; the state keeps a president. */
const STANDARD_OF_LIVING: Record<ConquestOffice, number> = {
  civilian: 5,
  concejal: 4,
  intendente: 5,
  diputado: 6,
  senador: 6,
  gobernador: 6,
  presidente: 0,
};
const PRICE_PRESSURE = 0.8;
/** Whoever has more lives better, and it shows in the bills. */
const MODEST_FUNDS = 40;
const COMFORT_SHARE = 0.1;
export const MAX_DEBT = 40;
const INTEREST = 0.04;
/** Turns of bills kept at home before paying a debt back. */
const CUSHION = 1;
const TIGHT_TURNS = 4;
const RICH_FUNDS = 140;
const TIGHT_OFFICE_FUNDS = 10;

export const debtOf = ({ world }: ConquestState): number => world?.debt ?? 0;

/** Whether the bills of a home are the player's to pay: not in prison, in hiding or on an empty seat. */
const paysBills = (state: ConquestState): boolean =>
  !!state.world && !state.world.jail && !leadsResistance(state) && state.player.status === 'active';

/** What living costs a turn at today's prices. */
export function costOfLiving(state: ConquestState): number {
  if (state.household) return state.world?.jail ? 0 : livingCost(state);
  if (!paysBills(state)) return 0;
  const { office, funds } = state.player;
  const standard = STANDARD_OF_LIVING[office];
  if (!standard) return 0;
  const comfort = Math.max(0, funds - MODEST_FUNDS) * COMFORT_SHARE;
  const dearer = 1 + (1 - purchasingPower(state)) * PRICE_PRESSURE;
  return Math.round(standard * dearer + comfort);
}

export function walletOf(state: ConquestState): Wallet {
  const { funds } = state.player;
  const cost = costOfLiving(state);
  if (debtOf(state)) return 'debt';
  if (funds >= RICH_FUNDS) return 'rich';
  if (!cost) return funds < TIGHT_OFFICE_FUNDS ? 'tight' : 'steady';
  if (funds < cost) return 'broke';
  return funds < cost * TIGHT_TURNS ? 'tight' : 'steady';
}

export const isShort = (state: ConquestState): boolean => ['debt', 'broke'].includes(walletOf(state));

/** Nobody knows them, nothing is left and the fridge is empty: whoever offers easy money finds them. */
export const isDesperate = (state: ConquestState): boolean =>
  paysBills(state) && !state.household && state.player.office === 'civilian' && isShort(state);

export function setDebt(state: ConquestState, owed: number): ConquestState {
  const { debt: _debt, ...world } = state.world!;
  const debt = Math.max(0, Math.min(MAX_DEBT, Math.round(owed)));
  return { ...state, world: debt ? { ...world, debt } : world };
}

/** Closing the turn, living is paid; what is missing is owed, and what is left over pays what was owed. */
export function settleLiving(state: ConquestState): ConquestState {
  if (state.household || !paysBills(state)) return state;
  const cost = costOfLiving(state);
  const before = debtOf(state);
  const left = Math.max(0, state.player.funds - cost);
  const owed = before + Math.ceil(before * INTEREST) + Math.max(0, cost - state.player.funds);
  const paidBack = Math.min(owed, Math.max(0, left - cost * CUSHION));
  const settled = setDebt({ ...state, player: { ...state.player, funds: left - paidBack } }, owed - paidBack);
  const after = debtOf(settled);
  if (!before === !after) return settled;
  return logWorld(settled, after ? 'in_debt' : 'debt_paid');
}
