import { easeFlashpoint } from '../flashpoints.js';
import { warmTo } from '../nations.js';
import type { FlashpointKind } from '../types.js';
import { gamble } from './crises.js';
import { option } from './option.js';
import type { WorldCardDefinition, WorldOption } from './types.js';

type Apply = NonNullable<WorldOption['apply']>;

const ease =
  (kind: FlashpointKind): Apply =>
  (state) =>
    easeFlashpoint(state, kind);

/** Backing one side costs the other's goodwill. */
const cross =
  (delta: number): Apply =>
  (state, { rival }) =>
    rival ? warmTo(state, rival, delta) : state;

const warm = (answer: WorldOption, ties: number): WorldOption => ({ ...answer, ties });

/** What happens elsewhere, on the desk of whoever governs. */
export const GLOBE_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'globe_oil_shock',
    options: [
      option('raise_prices', { nation: { deficit: -3, approval: -4, unrest: 3 } }),
      option('freeze_prices', { nation: { deficit: 4, approval: 3, inflation: -1 } }),
      warm(option('sell_our_oil', { nation: { reserves: 4, inflation: 2 } }), 5),
    ],
  },
  {
    id: 'globe_trade_war',
    options: [
      warm(option('back_first', { nation: { markets: 2 } }, cross(-14)), 12),
      warm(option('back_second', { nation: { reserves: 2 } }, cross(12)), -14),
      {
        id: 'sell_to_both',
        ...gamble(0.55, { nation: { reserves: 5, markets: 2 } }, { nation: { markets: -4, approval: -2 } }),
      },
    ],
  },
  {
    id: 'globe_border_clash',
    options: [
      warm(option('send_mediator', { funds: -6, nation: { approval: 3 } }, ease('border_clash')), 4),
      warm(option('sell_supplies', { nation: { reserves: 4, approval: -3 } }, cross(-12)), 6),
      option('stay_out', { nation: { unrest: -1 } }),
    ],
  },
  {
    id: 'globe_coup',
    options: [
      warm(option('recognise', { nation: { markets: 2, approval: -4 } }), 14),
      warm(option('condemn', { nation: { approval: 4 } }), -14),
      warm(option('open_embassy', { renown: 4, nation: { deficit: 1, approval: 1 } }), -6),
    ],
  },
  {
    id: 'globe_debt_crisis',
    options: [
      warm(option('lend_hand', { nation: { reserves: -4, approval: -1 } }, ease('debt_crisis')), 18),
      option('guard_reserves', { nation: { reserves: 2, markets: -1 } }),
      {
        id: 'court_investors',
        ...gamble(0.5, { nation: { markets: 5, dollar: -2 } }, { nation: { markets: -4, dollar: 2 } }),
      },
    ],
  },
  {
    id: 'globe_epidemic',
    options: [
      warm(option('stop_flights', { nation: { markets: -2, unrest: -2, approval: 1 } }), -5),
      warm(option('send_doctors', { nation: { deficit: 3, approval: 2 } }, ease('epidemic')), 16),
      {
        id: 'wait_and_see',
        ...gamble(0.5, { nation: { markets: 2 } }, { nation: { unrest: 6, approval: -5 } }),
      },
    ],
  },
  {
    id: 'globe_bad_harvest',
    options: [
      option('sell_everything', { nation: { reserves: 6, inflation: 3 } }),
      option('tax_exports', { nation: { deficit: -4, unrest: 3, approval: -1 } }),
      warm(option('send_wheat', { nation: { reserves: -1, approval: 2 } }, ease('bad_harvest')), 16),
    ],
  },
  {
    id: 'globe_canal_block',
    options: [
      option('pay_long_route', { nation: { reserves: -3, inflation: -1 } }),
      {
        id: 'escort_ships',
        ...gamble(0.6, { nation: { markets: 4, approval: 3 } }, { nation: { reserves: -3, approval: -4 } }),
      },
      warm(option('offer_port', { nation: { deficit: 2, markets: 2 } }, ease('canal_block')), 10),
    ],
  },
];

/** The same troubles as they reach whoever does not govern. */
const STREET_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'street_flash_oil_shock',
    options: [
      option('share_rides', { renown: 4, support: 1 }),
      option('fill_drums', { funds: 7, heat: 5, renown: -2 }),
      option('protest_at_pump', { renown: 3, unrest: 5 }),
    ],
  },
  {
    id: 'street_flash_trade_war',
    options: [
      option('sell_to_first', { funds: 7 }),
      option('make_it_here', { funds: -6, renown: 5, unrest: -2 }),
      { id: 'stock_up', ...gamble(0.5, { funds: 13 }, { funds: -9 }) },
    ],
  },
  {
    id: 'street_flash_border_clash',
    options: [
      option('host_family', { funds: -4, renown: 6 }),
      option('march_for_peace', { renown: 3, support: 2, unrest: 2 }, ease('border_clash')),
      option('write_report', { funds: 4, renown: 2, security: -5 }),
    ],
  },
  {
    id: 'street_flash_coup',
    options: [
      option('join_vigil', { renown: 4, unrest: 1 }),
      option('hide_exile', { funds: -3, renown: 6, heat: 6 }),
      option('keep_working', { funds: 4 }),
    ],
  },
  {
    id: 'street_flash_debt_crisis',
    options: [
      option('buy_dollars', { funds: 6, nation: { dollar: 1 } }),
      option('calm_the_queue', { renown: 4, unrest: -3 }),
      { id: 'buy_cheap_bonds', ...gamble(0.45, { funds: 16 }, { funds: -10 }) },
    ],
  },
  {
    id: 'street_flash_epidemic',
    options: [
      option('volunteer', { renown: 7, security: -7 }),
      option('sew_masks', { funds: 4, renown: 2 }),
      option('stay_home', { funds: -3, security: 5 }),
    ],
  },
  {
    id: 'street_flash_bad_harvest',
    options: [
      option('work_harvest', { funds: 8, security: -2 }),
      option('community_oven', { funds: -4, support: 3, unrest: -4 }),
      option('hoard_flour', { funds: 9, renown: -5 }),
    ],
  },
  {
    id: 'street_flash_canal_block',
    options: [
      option('fix_old_parts', { funds: 6, renown: 1 }),
      option('organise_swap', { renown: 5, unrest: -2 }),
      option('resell_stock', { funds: 9, renown: -4 }),
    ],
  },
];

export const FLASHPOINT_CARDS: readonly WorldCardDefinition[] = [...GLOBE_CARDS, ...STREET_CARDS];
