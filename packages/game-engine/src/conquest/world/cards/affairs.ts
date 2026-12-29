import type { ConquestState } from '../../types.js';
import { voteBill } from '../congress.js';
import { rallyAlly, signPeace, strikeAbroad } from '../diplomacy.js';
import { growFaith, setOfficialFaith } from '../faith.js';
import { nearestProvince } from '../grid.js';
import { changeTies, tiesWith, warmTo } from '../nations.js';
import { updateWorld } from '../state.js';
import type { Chamber, Faith, WorldCard } from '../types.js';
import type { WorldCardDefinition, WorldOption } from './types.js';

type Apply = NonNullable<WorldOption['apply']>;

const treaty =
  (bill: string, everyone = 0): Apply =>
  (state, { nation }) =>
    voteBill(state, { bill, nation: nation! }, { everyone });

/** The embassies: each country comes with what it wants. */
const NATION_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'nation_trade_offer',
    options: [
      {
        id: 'sign',
        error: (state, { nation }) =>
          tiesWith(state, nation!).treaties.includes('trade') ? 'has_treaty' : null,
        apply: treaty('free_trade', 0.3),
      },
      { id: 'ask_more', effect: { nation: { markets: 1 } }, ties: -3 },
      { id: 'decline', ties: -7 },
    ],
  },
  {
    id: 'nation_loan_offer',
    options: [
      {
        id: 'sign',
        error: (state, { nation }) =>
          tiesWith(state, nation!).treaties.includes('loan') ? 'has_treaty' : null,
        apply: treaty('foreign_loan', 0.3),
      },
      { id: 'only_part', effect: { nation: { reserves: 2, deficit: 0.5 } }, ties: 2 },
      { id: 'decline', effect: { nation: { approval: 1 } }, ties: -4 },
    ],
  },
  {
    id: 'nation_disaster',
    options: [
      {
        id: 'send_help',
        effect: { funds: -8, renown: 3 },
        ties: 22,
        leadsTo: { card: 'nation_thanks', turns: 4 },
      },
      { id: 'send_words', ties: 4 },
      { id: 'look_away', ties: -8 },
    ],
  },
  {
    id: 'nation_complaint',
    options: [
      { id: 'apologize', effect: { nation: { approval: -2 } }, tension: -1 },
      { id: 'talk', effect: { funds: -3 }, ties: 3 },
      { id: 'answer_back', effect: { nation: { approval: 2 } }, tension: 1 },
    ],
  },
  {
    id: 'nation_spy',
    options: [
      { id: 'expel', effect: { nation: { approval: 2 } }, tension: 1 },
      {
        id: 'trade_spy',
        effect: { security: 6 },
        ties: 5,
        science: 4,
      },
      { id: 'hush', effect: { security: -5 }, ties: 8 },
    ],
  },
  {
    id: 'nation_base',
    options: [
      {
        id: 'allow',
        effect: { nation: { reserves: 3, approval: -4, unrest: 1 } },
        ties: 18,
        apply: (state, { nation }) =>
          changeTies(state, nation!, ({ treaties }) => ({
            treaties: [...new Set([...treaties, 'base' as const])],
          })),
      },
      { id: 'only_training', effect: { security: 5 }, ties: 5 },
      { id: 'refuse', effect: { nation: { approval: 3 } }, ties: -14 },
    ],
  },
  {
    id: 'nation_asks_strike',
    options: [
      {
        id: 'accept',
        effect: { nation: { approval: -5, unrest: 2 } },
        error: (_state, { rival }) => (rival ? null : 'unwilling'),
        ties: 25,
        apply: (state, { rival }) => strikeAbroad(state, rival!),
      },
      {
        id: 'mediate',
        effect: { renown: 5, funds: -4 },
        ties: -3,
        apply: (state, { rival }) => (rival ? warmTo(state, rival, 8) : state),
      },
      { id: 'refuse', effect: { nation: { approval: 2 } }, ties: -16 },
    ],
  },
  {
    id: 'nation_sanctions',
    options: [
      { id: 'give_ground', effect: { nation: { approval: -3 } }, tension: -2 },
      { id: 'find_partners', effect: { funds: -5, nation: { markets: 1 } }, ties: -2 },
      { id: 'sanction_back', effect: { nation: { approval: 3, dollar: 1 } }, tension: 1 },
    ],
  },
  {
    id: 'nation_ultimatum',
    options: [
      { id: 'accept_terms', effect: { nation: { approval: -8 } }, tension: -3 },
      { id: 'buy_time', effect: { funds: -6 }, tension: -1 },
      { id: 'reject', effect: { nation: { approval: 5 } }, tension: 1 },
    ],
  },
  {
    id: 'nation_hotline',
    options: [
      { id: 'pick_up', effect: { nation: { approval: -1 } }, tension: -2 },
      { id: 'send_envoy', effect: { funds: -5, renown: 2 }, tension: -1 },
      { id: 'hang_up', effect: { nation: { approval: 2 } }, ties: -10 },
    ],
  },
  {
    id: 'nation_clash',
    options: [
      { id: 'pull_back', effect: { nation: { approval: -5 } }, tension: -2 },
      { id: 'hold_line', effect: { security: -3, nation: { approval: 1 } }, ties: -6 },
      { id: 'fire_back', effect: { nation: { approval: 4 } }, tension: 1 },
    ],
  },
  {
    id: 'nation_declares_war',
    options: [
      { id: 'last_call', effect: { funds: -8, nation: { approval: -6 } }, tension: -2 },
      {
        id: 'ask_allies',
        effect: { renown: 3 },
        tension: 1,
        apply: (state, { nation }) => rallyAlly(state, nation!),
      },
      { id: 'accept_war', effect: { nation: { approval: 4 } }, tension: 1 },
    ],
  },
  {
    id: 'peace_offer',
    options: [
      { id: 'sign_peace', apply: (state, { nation }) => signPeace(state, nation!) },
      { id: 'demand_more', effect: { nation: { approval: 2 } }, ties: -5 },
    ],
  },
  {
    id: 'peace_dictated',
    options: [
      {
        id: 'surrender',
        effect: { nation: { approval: -8, reserves: -4 } },
        apply: (state, { nation }) => signPeace(state, nation!),
      },
      { id: 'fight_on', effect: { security: -10, nation: { approval: 3, unrest: 3 } } },
    ],
  },
];

const localFaith =
  (points: number): Apply =>
  (state, { cell, faith }) =>
    growFaith(state, nearestProvince(cell), faith!, points);

const adopt = (state: ConquestState, { faith }: WorldCard): ConquestState =>
  voteBill(state, { bill: 'official_faith', faith: faith! });

/** Communities ask for a place; the state answers, and people remember how. */
const FAITH_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'faith_temple',
    options: [
      { id: 'give_land', effect: { unrest: -2, nation: { deficit: 0.5 } }, apply: localFaith(5) },
      { id: 'allow_it', effect: { unrest: -1 }, apply: localFaith(2.5) },
      { id: 'refuse', effect: { unrest: 5 }, apply: localFaith(-1) },
    ],
  },
  {
    id: 'faith_newcomers',
    options: [
      { id: 'welcome', effect: { unrest: 1, nation: { unemployment: -0.1 } }, apply: localFaith(7) },
      { id: 'integrate', effect: { unrest: -3, nation: { deficit: 0.5 } }, apply: localFaith(4) },
      { id: 'limit', effect: { unrest: 3 }, apply: localFaith(1) },
    ],
  },
  {
    id: 'faith_festival',
    options: [
      { id: 'attend', effect: { unrest: -4, renown: 2 }, apply: localFaith(1.5) },
      { id: 'invite_all', effect: { funds: -5, unrest: -7 } },
      { id: 'skip', effect: { unrest: 1 } },
    ],
  },
  {
    id: 'faith_tension',
    options: [
      { id: 'interfaith_table', effect: { funds: -4, unrest: -9 } },
      { id: 'protect_minority', effect: { unrest: -3, nation: { approval: 1 } }, apply: localFaith(1) },
      { id: 'stay_out', effect: { unrest: 6 } },
    ],
  },
  {
    id: 'faith_official_movement',
    options: [
      { id: 'send_to_congress', apply: adopt },
      { id: 'referendum', effect: { funds: -6, unrest: 2 }, apply: localFaith(3) },
      {
        id: 'secular_state',
        effect: { nation: { approval: 1 } },
        apply: (state) => (state.world!.official ? setOfficialFaith(state, null) : state),
      },
    ],
  },
];

const seat =
  (chamber: Chamber): Apply =>
  (state) =>
    updateWorld(
      { ...state, player: { ...state.player, office: chamber === 'senado' ? 'senador' : 'diputado' } },
      { chamber },
    );
const motionOf = ({ bill, nation, faith }: WorldCard) => ({
  bill: bill!,
  ...(nation && { nation }),
  ...(faith && { faith: faith as Faith }),
});
/** The bench follows its member as far as their name goes. */
const cast =
  (own: number, everyone = 0): Apply =>
  (state, card) => {
    const weight = 0.4 + state.player.renown / 60;
    return voteBill(state, motionOf(card), { own: own * weight, everyone: everyone * weight });
  };

const HOUSE_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'bill_vote',
    options: [
      { id: 'vote_yes', effect: { renown: 1 }, apply: cast(1.2) },
      { id: 'vote_no', effect: { renown: 1 }, apply: cast(-1.2) },
      {
        id: 'trade_vote',
        effect: { unrest: -5, support: 2, renown: -2 },
        isAtHome: true,
        apply: cast(1.2, 0.25),
      },
      { id: 'lead_against', effect: { funds: -5, renown: 4 }, apply: cast(-1.6, -0.6) },
    ],
  },
  /** Only waiting in games saved before each chamber had its own election. */
  {
    id: 'chamber_choice',
    options: [
      { id: 'deputies', effect: { renown: 2 }, apply: seat('diputados') },
      { id: 'senate', effect: { security: 6 }, apply: seat('senado') },
    ],
  },
];

export const AFFAIR_CARDS: readonly WorldCardDefinition[] = [...NATION_CARDS, ...FAITH_CARDS, ...HOUSE_CARDS];
