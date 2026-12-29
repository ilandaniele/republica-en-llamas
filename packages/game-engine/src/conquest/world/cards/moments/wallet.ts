import { nationalEconomy, purchasingPower } from '../../../economy.js';
import type { ConquestState } from '../../../types.js';
import { debtOf, isDesperate, isShort, setDebt, walletOf } from '../../money.js';
import type { Wallet } from '../../money.js';
import { leadsResistance } from '../../sides.js';
import { gangGround } from '../../turf.js';
import { gamble } from '../crises.js';
import { heist } from '../heist.js';
import { option } from '../option.js';
import type { Moment, WorldOption } from '../types.js';

type Test = (state: ConquestState) => boolean;

const EXPENSIVE = 0.9;
const HEAVY_DEBT = 12;
/** Monthly prices at which people run to take their money out. */
const PANIC_INFLATION = 90;
const GOVERNING = ['concejal', 'intendente', 'gobernador', 'diputado', 'senador'];

const when =
  (weight: number, holds: Test): Moment['arise'] =>
  (state) => {
    const isFree = state.player.status === 'active' && !leadsResistance(state);
    return isFree && holds(state) ? { weight, cell: state.world!.hero.cell } : null;
  };
const has =
  (...wallets: Wallet[]): Test =>
  (state) =>
    wallets.includes(walletOf(state));
const isCivilian: Test = ({ player }) => player.office === 'civilian';

const lend =
  (amount: number): NonNullable<WorldOption['apply']> =>
  (state) =>
    state.household ? state : setDebt(state, debtOf(state) + amount);
const forgive = (amount: number) => lend(-amount);

/** What happens to people depending on how much is left in their pocket. */
export const WALLET_MOMENTS: readonly Moment[] = [
  {
    id: 'prices_up',
    arise: when(3, (state) => has('tight', 'broke', 'debt')(state) && purchasingPower(state) < EXPENSIVE),
    options: [
      option('buy_together', { renown: 3, funds: 2 }),
      { id: 'ask_for_raise', ...gamble(0.5, { funds: 9, renown: 2 }, { security: -5 }) },
      option('second_job', { funds: 7, security: -5 }),
    ],
  },
  {
    id: 'rent_abuse',
    arise: when(3, (state) => isCivilian(state) && has('tight', 'broke', 'debt')(state)),
    options: [
      option('pay_the_rise', { funds: -9, security: 3 }),
      option('move_far_away', { renown: -3, security: -4 }),
      { id: 'fight_the_rise', ...gamble(0.55, { renown: 6 }, { funds: -6, security: -8 }) },
    ],
  },
  {
    id: 'empty_fridge',
    arise: when(4, (state) => isCivilian(state) && isShort(state)),
    options: [
      option('soup_kitchen', { security: 3, renown: 1 }),
      option('sell_the_tv', { funds: 8, security: -3 }),
      {
        ...option('borrow_from_lender', { funds: 14 }, lend(18)),
        error: (state) => (state.household ? 'not_here' : null),
      },
    ],
  },
  {
    id: 'debt_collector',
    arise: when(5, (state) => debtOf(state) >= HEAVY_DEBT),
    options: [
      option('pay_a_part', { funds: -5 }, forgive(9)),
      { id: 'hide_from_them', ...gamble(0.5, { security: -2 }, { security: -14, renown: -3 }) },
      option('work_it_off', { security: -7, renown: -2 }, forgive(8)),
    ],
  },
  {
    id: 'offer_bank',
    arise: when(6, isDesperate),
    options: [
      heist('go_in', { chance: 0.42, prize: { funds: 46, heat: 18 }, prison: 9 }),
      option('warn_the_bank', { funds: 5, renown: 4, security: -12 }),
      option('say_no', { security: 2 }),
    ],
  },
  {
    id: 'offer_pensioners',
    arise: when(6, isDesperate),
    options: [
      heist('go_in', { chance: 0.6, prize: { funds: 18, heat: 10, renown: -8 }, prison: 6 }),
      option('warn_them', { renown: 6, security: -5 }),
      option('say_no', { security: 2 }),
    ],
  },
  {
    id: 'offer_packets',
    arise: when(6, isDesperate),
    options: [
      heist('sell_them', { chance: 0.62, prize: { funds: 22, heat: 13 }, prison: 5 }),
      option('report_them', { renown: 5, security: -10 }),
      option('say_no', { security: 2 }),
    ],
  },
  {
    id: 'offer_corner',
    arise: when(6, (state) => isDesperate(state) && !!gangGround(state)),
    options: [
      heist('keep_watch', { chance: 0.74, prize: { funds: 13, heat: 8, security: 4 }, prison: 4 }),
      option('ask_the_parish', { funds: 4, renown: 2 }),
      option('say_no', { security: -3 }),
    ],
  },
  {
    id: 'office_envelope',
    arise: when(
      3,
      (state) => GOVERNING.includes(state.player.office) && has('tight', 'broke', 'debt')(state),
    ),
    options: [
      heist('keep_it', { chance: 0.7, prize: { funds: 28, renown: -2 }, prison: 7 }),
      option('hand_it_in', { renown: 8, security: -5 }),
      option('send_it_back', { renown: 1 }),
    ],
  },
  {
    id: 'bank_closing',
    arise: when(4, (state) => {
      const economy = nationalEconomy(state);
      return (
        isCivilian(state) && !!economy && economy.inflation >= PANIC_INFLATION && state.player.funds >= 35
      );
    }),
    options: [
      { id: 'queue_all_night', ...gamble(0.7, { security: -3, funds: 4 }, { funds: -14 }) },
      { id: 'buy_dollars', ...gamble(0.6, { funds: 12, heat: 3 }, { funds: -10, heat: 4 }) },
      option('trust_the_bank', { funds: -12, renown: 2 }),
    ],
  },
  {
    id: 'sure_business',
    arise: when(2.5, (state) => isCivilian(state) && state.player.funds >= 70),
    options: [
      { id: 'put_money_in', ...gamble(0.35, { funds: 26 }, { funds: -24 }) },
      option('open_a_shop', { funds: -14, renown: 6, support: 2 }),
      option('warn_the_family', { renown: 3 }),
    ],
  },
  {
    id: 'tax_letter',
    arise: when(2.5, (state) => isCivilian(state) && has('rich')(state)),
    options: [
      option('pay_it_all', { funds: -16, renown: 4 }),
      heist('hide_it_abroad', { chance: 0.75, prize: { funds: 6, heat: 8 }, prison: 5 }),
      option('hire_accountant', { funds: -8, renown: -2 }),
    ],
  },
];
