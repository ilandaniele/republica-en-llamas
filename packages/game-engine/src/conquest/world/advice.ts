import { CONQUEST_TRADES, PLAYER_PARTY_COLORS } from '../constants.js';
import { ECONOMIC_MEASURE_IDS } from '../measures.js';
import { openOffices } from '../elections.js';
import { conquestActionError, openParties, reachableProvinces } from '../rules.js';
import type { ConquestAction, ConquestState } from '../types.js';
import { worldActionError } from './actions.js';
import type { WorldAction } from './actions.js';
import { actsOffered } from './acts.js';
import { BILLS } from './congress.js';
import { DECREES } from './decrees.js';
import { GROUP_KINDS } from './group.js';
import { openTechnologies } from './tech.js';

type Offer<T> = readonly [id: string, order: T];

const ANY_NAME = 'x';

function careerOffers(state: ConquestState): Offer<ConquestAction>[] {
  const province = reachableProvinces(state)[0] ?? state.player.home;
  return [
    ['work', { type: 'work' }],
    ['fundraise', { type: 'fundraise' }],
    ['militate', { type: 'militate', province }],
    ['campaign', { type: 'campaign', province }],
    ['call_internal', { type: 'call_internal' }],
    ...openOffices(state.player).map(
      (office) => [`run_for_office:${office}`, { type: 'run_for_office', office }] as const,
    ),
    ['hire_security', { type: 'hire_security' }],
    ['march', { type: 'march' }],
    ['volunteer', { type: 'volunteer' }],
    ['invest', { type: 'invest', province }],
    ['spy_on', { type: 'spy_on', province }],
    ['signature', { type: 'signature', province }],
    ['public_duty', { type: 'public_duty', province }],
    ['found_party', { type: 'found_party', name: ANY_NAME, color: PLAYER_PARTY_COLORS[0]! }],
    ...openParties(state).map((party) => [`join_party:${party}`, { type: 'join_party', party }] as const),
    ...CONQUEST_TRADES.map((path) => [`choose_path:${path}`, { type: 'choose_path', path }] as const),
    ...ECONOMIC_MEASURE_IDS.map(
      (measure) => [`measure:${measure}`, { type: 'economic_measure', measure }] as const,
    ),
  ];
}

const worldOffers = (state: ConquestState): Offer<WorldAction>[] => [
  ...actsOffered(state).map((act) => [`act:${act}`, { type: 'act', act }] as const),
  ...DECREES.map((decree) => [`decree:${decree}`, { type: 'decree', decree }] as const),
  ...openTechnologies(state).map(({ id }) => [`research:${id}`, { type: 'research', tech: id }] as const),
  ...BILLS.map(({ id }) => [`bill:${id}`, { type: 'send_bill', bill: id }] as const),
  ['found_group', { type: 'found_group', kind: GROUP_KINDS[0]!, name: ANY_NAME }],
];

/** Ids of the main things the player can do right now in the living world; none with a card to answer. */
export function availableActions(state: ConquestState): string[] {
  if (state.isOver || state.pendingEvent || state.world?.cards.length !== 0) return [];
  return [
    ...careerOffers(state).filter(([, order]) => !conquestActionError(state, order)),
    ...worldOffers(state).filter(([, order]) => !worldActionError(state, order)),
  ]
    .map(([id]) => id)
    .concat('end_turn');
}
