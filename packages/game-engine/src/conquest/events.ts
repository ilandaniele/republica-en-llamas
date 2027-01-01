import { inTrade, isKnown, pick, raiseUnrest, stateProvinces } from './cards.js';
import type { ConquestCard } from './cards.js';
import {
  ARREST_HEAT,
  ASSASSINATION_CHANCE,
  ASSASSINATION_THRESHOLD,
  CAPITAL,
  COUP_UNREST,
  EXPOSURE,
  REBELLION_UNREST,
} from './constants.js';
import { applyEffect } from './effects.js';
import { ERA_CARDS } from './eraCards.js';
import { muster } from './forces.js';
import { convict, recordRank } from './life.js';
import { imprison } from './world/jail.js';
import { NEIGHBOUR_CARDS } from './neighbours.js';
import { NEWS_CARDS } from './newsCards.js';
import { POLITICS_CARDS } from './politics/cards.js';
import { existsBy, scenarioEventBias } from './scenarios.js';
import { stepRng, withProvince } from './support.js';
import { TRADE_CARDS } from './tradeCards.js';
import { startResistance } from './war.js';
import type { ConquestPath, ConquestState, PendingConquestEvent } from './types.js';

const home = (state: ConquestState) => state.player.home;
const always = () => 1;
const isLeader = (state: ConquestState) =>
  state.player.status === 'active' && ['gobernador', 'presidente'].includes(state.player.office);

/** Grassroots cards: frequent on the street and in local seats, rare once in high office. */
const GRASSROOTS_WEIGHT: Record<ConquestState['player']['office'], number> = {
  civilian: 1.4,
  concejal: 1.2,
  intendente: 0.9,
  diputado: 0.6,
  senador: 0.5,
  gobernador: 0.3,
  presidente: 0.15,
};
const FIRST_VIRAL_CLIP = 2006;
const grassroots = (state: ConquestState) => GRASSROOTS_WEIGHT[state.player.office];
const isKnownInParty = (state: ConquestState) => !!state.player.party && isKnown(state);
const isKnownOrIn =
  (...trades: ConquestPath[]) =>
  (state: ConquestState) =>
    isKnown(state) || inTrade(state, trades);
const grassrootsInParty = (state: ConquestState) => (state.player.party ? grassroots(state) : 0);

function attack(
  state: ConquestState,
  _province: string,
  rng: () => number,
): [ConquestState, PendingConquestEvent['outcome']] {
  if (state.player.security < ASSASSINATION_THRESHOLD && rng() < ASSASSINATION_CHANCE) {
    return [
      {
        ...state,
        player: { ...state.player, status: 'dead' },
        isOver: true,
        log: [...state.log, { turn: state.turn, kind: 'assassinated' }],
      },
      'killed',
    ];
  }
  return [
    { ...state, player: { ...state.player, security: Math.max(0, state.player.security - 10) } },
    'survived',
  ];
}

function revolt(state: ConquestState, province: string): [ConquestState, PendingConquestEvent['outcome']] {
  const next = withProvince(state, province, (p) => ({
    force: 'rebels',
    ...muster(p, Math.max(3, 2 + Math.floor(p.unrest / 20)), 'rebels'),
  }));
  return [next, undefined];
}

const GRASSROOTS_CARDS: readonly ConquestCard[] = [
  {
    id: 'student_march',
    weight: grassroots,
    target: home,
    onDraw: raiseUnrest(4),
    choices: [
      { renown: 4, security: -4 },
      { funds: -5, support: 3 },
    ],
  },
  {
    id: 'union_assembly',
    fits: isKnownOrIn('worker', 'union'),
    weight: grassroots,
    target: home,
    choices: [
      { renown: 3, support: 2, funds: -4 },
      { funds: 6, renown: -2 },
    ],
  },
  {
    id: 'club_board',
    weight: grassroots,
    target: home,
    choices: [{ funds: -8, renown: 5, support: 2 }, { renown: 2 }],
  },
  {
    id: 'radio_interview',
    fits: isKnown,
    weight: grassroots,
    target: home,
    choices: [{ renown: 4 }, { renown: 6, support: -2 }],
  },
  {
    id: 'soup_kitchen',
    weight: grassroots,
    target: home,
    choices: [
      { funds: -10, support: 4, unrest: -5 },
      { renown: 2, unrest: 3 },
    ],
  },
  {
    id: 'viral_clip',
    weight: (state) => (existsBy(state, FIRST_VIRAL_CLIP) ? grassroots(state) : 0),
    target: home,
    choices: [
      { renown: 5, security: -3 },
      { funds: -4, renown: 2 },
    ],
  },
  {
    id: 'council_gossip',
    weight: grassrootsInParty,
    target: home,
    choices: [{ funds: -6 }, { renown: -3, support: -2 }],
  },
  {
    id: 'folk_festival',
    weight: grassroots,
    target: home,
    choices: [{ funds: -6, support: 3, renown: 2 }, { funds: 8 }],
  },
];

const NOBODY_WEIGHT = 1.4;
const PARTY_INVITATION = 'party_doorbell';

/** The everyday life of someone nobody knows yet: the first steps before politics looks for them. */
const NOBODY_CARDS: readonly ConquestCard[] = (
  [
    ['rent_rise', [{ funds: -7 }, { renown: 3, security: -2 }]],
    ['odd_job', [{ funds: 9 }, { renown: 3 }]],
    ['dark_street', [{ renown: 3 }, { funds: -5, renown: 2, unrest: -3 }]],
    ['school_coop', [{ renown: 4 }, { funds: -4, renown: 2 }]],
    ['bus_line', [{ renown: 5, unrest: 4 }, { renown: 2 }]],
    ['cousin_loan', [{ funds: -7, security: 4 }, { renown: -1 }]],
    [
      'block_robbery',
      [
        { renown: 3, unrest: -3 },
        { funds: -7, security: 6 },
      ],
    ],
    ['party_doorbell', [{ renown: 4, security: -2 }, { security: 3 }]],
  ] satisfies [string, ConquestCard['choices']][]
).map(([id, choices]) => ({
  id,
  weight: () => NOBODY_WEIGHT,
  fits: (state) => !isKnown(state) && !(id === PARTY_INVITATION && state.player.party),
  target: home,
  choices,
}));

/** The police come knocking once heat builds up; the more heat, the likelier it is drawn. */
const ARREST_WEIGHT = 4;

/** The state province with the most unrest: where nobody wants to be posted. */
function hottestProvince(state: ConquestState): string {
  const candidates = stateProvinces(state, () => true);
  return candidates.reduce(
    (hottest, id) => (state.provinces[id]!.unrest > state.provinces[hottest]!.unrest ? id : hottest),
    candidates[0] ?? state.player.home,
  );
}

/** Turns a caught criminal serves in the living world. */
const MONTHS_INSIDE = 5;

const PATH_CARDS: readonly ConquestCard[] = [
  {
    id: 'arrest',
    weight: (s) => (s.player.heat >= ARREST_HEAT ? ARREST_WEIGHT : 0),
    target: home,
    choices: [
      { funds: -30, heat: -30 },
      { renown: -5, heat: -50, security: -10 },
    ],
    onResolve: (state, choice) => {
      if (choice === 0) return state;
      return state.world ? imprison(state, MONTHS_INSIDE) : convict(state);
    },
  },
  {
    id: 'promotion',
    weight: (s) => (inTrade(s, ['military', 'police'], 1) ? 1 : 0),
    target: hottestProvince,
    choices: [{ rank: 1, security: -5 }, { renown: 2 }],
  },
  {
    id: 'big_deal',
    weight: (s) => (inTrade(s, ['business'], 2) ? 1 : 0),
    target: home,
    choices: [{ funds: 30, unrest: 5 }, { renown: 3 }],
  },
];

export const CONQUEST_CARDS: readonly ConquestCard[] = [
  ...GRASSROOTS_CARDS,
  ...NOBODY_CARDS,
  ...PATH_CARDS,
  ...TRADE_CARDS,
  ...ERA_CARDS,
  {
    id: 'protest',
    fits: isKnown,
    weight: always,
    target: home,
    onDraw: raiseUnrest(10),
    choices: [
      { unrest: -12, funds: -8 },
      { support: -3, renown: 1 },
    ],
  },
  {
    id: 'donor',
    weight: always,
    fits: isKnownInParty,
    target: home,
    choices: [{ funds: 20, renown: -3 }, { renown: 2 }],
  },
  {
    id: 'scandal',
    fits: isKnown,
    weight: (s) => (s.player.office === 'civilian' ? 0.3 : 1),
    target: home,
    choices: [{ funds: -15 }, { renown: -5, support: -3 }],
  },
  {
    id: 'media',
    fits: isKnown,
    weight: always,
    target: home,
    choices: [
      { renown: 5, funds: -5 },
      { renown: 3, security: -5 },
    ],
  },
  {
    id: 'union',
    fits: isKnownOrIn('worker', 'union'),
    weight: always,
    target: home,
    choices: [
      { support: 4, funds: -10 },
      { unrest: 8, funds: 5 },
    ],
  },
  {
    id: 'flood',
    weight: always,
    target: home,
    onDraw: raiseUnrest(6),
    choices: [{ funds: -12, support: 5, unrest: -8 }, { support: -4 }],
  },
  {
    id: 'defector',
    fits: isKnown,
    weight: (s) => (s.player.party ? 1 : 0),
    target: home,
    choices: [{ support: 5, funds: -10 }, { renown: 1 }],
  },
  {
    id: 'harvest',
    weight: always,
    fits: isKnownInParty,
    target: home,
    choices: [{ funds: 10 }, { support: 3 }],
  },
  {
    id: 'threat',
    weight: (s) =>
      EXPOSURE[s.player.office] * 0.4 + (s.player.security < 30 && s.player.office !== 'civilian' ? 1.2 : 0),
    target: home,
    onDraw: attack,
    choices: [
      { funds: -20, security: 30 },
      { renown: 4, security: -5 },
    ],
  },
  {
    id: 'rebellion',
    weight: (s) =>
      s.warMode && isLeader(s) && stateProvinces(s, (u) => u >= REBELLION_UNREST).length ? 1.2 : 0,
    target: (s, rng) =>
      pick(
        stateProvinces(s, (u) => u >= REBELLION_UNREST),
        rng,
      ),
    onDraw: revolt,
    choices: [{ funds: -15, unrest: -15 }, { renown: 3 }],
  },
  ...NEIGHBOUR_CARDS,
  ...NEWS_CARDS,
  ...POLITICS_CARDS,
  {
    id: 'coup',
    weight: (s) =>
      s.warMode &&
      s.player.status === 'active' &&
      s.player.office === 'presidente' &&
      s.provinces[CAPITAL]!.unrest >= COUP_UNREST
        ? 1
        : 0,
    target: () => CAPITAL,
    onDraw: (state) => [startResistance(state), 'uprising'],
    choices: [{ renown: 5 }, { funds: 10 }],
  },
];

export const GRASSROOTS_CARD_IDS: readonly string[] = GRASSROOTS_CARDS.map((card) => card.id);
export const NOBODY_CARD_IDS: readonly string[] = NOBODY_CARDS.map((card) => card.id);

export function getConquestCard(id: string): ConquestCard {
  const card = CONQUEST_CARDS.find((candidate) => candidate.id === id);
  if (!card) throw new Error(`Unknown conquest card: ${id}`);
  return card;
}

/** Applies a card's immediate effect and leaves it pending for the player's response. */
export function triggerConquestEvent(state: ConquestState, cardId: string, province?: string): ConquestState {
  const card = getConquestCard(cardId);
  const [rng, next] = stepRng(state);
  const target = province ?? card.target(state, rng) ?? state.player.home;
  const [drawn, outcome] = card.onDraw ? card.onDraw(next, target, rng) : [next, undefined];
  return {
    ...drawn,
    pendingEvent: { cardId, province: target, ...(outcome ? { outcome } : {}) },
    log: [...drawn.log, { turn: state.turn, kind: 'event', cardId, province: target }],
  };
}

/** Turns a card stays away in the living world, unless there is nothing else to deal. */
const EVENT_REST = 9;

const cameUpLately = ({ world, log, turn }: ConquestState, id: string): boolean =>
  !!world &&
  log.some((entry) => entry.kind === 'event' && entry.cardId === id && turn - entry.turn < EVENT_REST);

export function drawConquestEvent(state: ConquestState): ConquestState {
  const [rng, next] = stepRng(state);
  const eligible = CONQUEST_CARDS.map((card) => ({
    card,
    weight: (card.fits?.(state) ?? true) ? card.weight(state) * scenarioEventBias(state, card.id) : 0,
  })).filter(({ card, weight }) => weight > 0 && card.target(state, () => 0) !== null);
  const fresh = eligible.filter(({ card }) => !cameUpLately(state, card.id));
  const deck = fresh.length ? fresh : eligible;
  const total = deck.reduce((sum, { weight }) => sum + weight, 0);
  let roll = rng() * total;
  const chosen = deck.find(({ weight }) => (roll -= weight) < 0) ?? deck.at(-1)!;
  return triggerConquestEvent(next, chosen.card.id);
}

/** Cards of the province that cannot be left unanswered, besides those of an election. */
const PRESSING_EVENTS: ReadonlySet<string> = new Set([
  'arrest',
  'scandal',
  'threat',
  'coup',
  'rent_rise',
  'block_robbery',
  'council_gossip',
  'business_inspection',
  'crime_witness',
  ...POLITICS_CARDS.map(({ id }) => id),
]);

/** What answering the card of the province takes from the turn's actions; only the living world charges for it. */
export const eventCost = ({ world }: ConquestState, cardId: string): number =>
  world && !PRESSING_EVENTS.has(cardId) ? 1 : 0;

/** Whether the card of the province can be left unanswered. */
export const canPassEvent = (state: ConquestState): boolean =>
  !state.isOver && !!state.pendingEvent && eventCost(state, state.pendingEvent.cardId) > 0;

export function canChooseEventOption(state: ConquestState, choice: 0 | 1): boolean {
  const pending = state.pendingEvent;
  if (!pending || state.isOver || state.actionPoints < eventCost(state, pending.cardId)) return false;
  const cost = getConquestCard(pending.cardId).choices[choice].funds ?? 0;
  return state.player.funds + Math.min(0, cost) >= 0;
}

export function resolveConquestEvent(state: ConquestState, choice: 0 | 1): ConquestState {
  const pending = state.pendingEvent!;
  const { choices, onResolve } = getConquestCard(pending.cardId);
  const effect = choices[choice];
  const actionPoints = state.actionPoints - eventCost(state, pending.cardId);
  const answered = { ...state, pendingEvent: null, actionPoints };
  const next = recordRank(applyEffect(answered, pending.province, effect));
  return onResolve ? onResolve(next, choice) : next;
}
