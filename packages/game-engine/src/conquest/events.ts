import { clamp } from '../utils.js';
import {
  ARREST_HEAT,
  ASSASSINATION_CHANCE,
  ASSASSINATION_THRESHOLD,
  BORDER_PROVINCES,
  CAPITAL,
  COUP_UNREST,
  EXPOSURE,
  REBELLION_UNREST,
} from './constants.js';
import { shiftCareer } from './paths.js';
import { scenarioEventBias } from './scenarios.js';
import { rollBetween, shiftSupport, stepRng, withProvince } from './support.js';
import { startResistance } from './war.js';
import type { ConquestEventChoice, ConquestState, PendingConquestEvent } from './types.js';

interface ConquestCard {
  id: string;
  weight: (state: ConquestState) => number;
  target: (state: ConquestState, rng: () => number) => string | null;
  onDraw?: (
    state: ConquestState,
    province: string,
    rng: () => number,
  ) => [ConquestState, PendingConquestEvent['outcome']];
  choices: readonly [ConquestEventChoice, ConquestEventChoice];
}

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
  gobernador: 0.3,
  presidente: 0.15,
};
const grassroots = (state: ConquestState) => GRASSROOTS_WEIGHT[state.player.office];
const grassrootsInParty = (state: ConquestState) => (state.player.party ? grassroots(state) : 0);

function pick<T>(items: readonly T[], rng: () => number): T | null {
  return items.length ? items[Math.floor(rng() * items.length)]! : null;
}

function stateProvinces(state: ConquestState, filter: (unrest: number, id: string) => boolean): string[] {
  return Object.values(state.provinces)
    .filter((p) => p.force === 'state' && filter(p.unrest, p.id))
    .map((p) => p.id);
}

function raiseUnrest(amount: number): NonNullable<ConquestCard['onDraw']> {
  return (state, province) => [
    withProvince(state, province, (p) => ({ unrest: clamp(p.unrest + amount, 0, 100) })),
    undefined,
  ];
}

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
    troops: Math.max(3, 2 + Math.floor(p.unrest / 20)),
  }));
  return [next, undefined];
}

function foreignIncursion(
  state: ConquestState,
  province: string,
  rng: () => number,
): [ConquestState, PendingConquestEvent['outcome']] {
  return [
    withProvince(state, province, () => ({ force: 'foreign', troops: rollBetween(rng, 4, 6) })),
    undefined,
  ];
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
    weight: grassroots,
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

/** The police come knocking once heat builds up; the more heat, the likelier it is drawn. */
const ARREST_WEIGHT = 4;

const inPath = (state: ConquestState, paths: readonly string[], minRank: number) =>
  paths.includes(state.player.path) && state.player.rank >= minRank;

/** The state province with the most unrest: where nobody wants to be posted. */
function hottestProvince(state: ConquestState): string {
  const candidates = stateProvinces(state, () => true);
  return candidates.reduce(
    (hottest, id) => (state.provinces[id]!.unrest > state.provinces[hottest]!.unrest ? id : hottest),
    candidates[0] ?? state.player.home,
  );
}

const PATH_CARDS: readonly ConquestCard[] = [
  {
    id: 'arrest',
    weight: (s) => (s.player.heat >= ARREST_HEAT ? ARREST_WEIGHT : 0),
    target: home,
    choices: [
      { funds: -30, heat: -30 },
      { renown: -5, heat: -50, security: -10 },
    ],
  },
  {
    id: 'promotion',
    weight: (s) => (inPath(s, ['military', 'police'], 1) ? 1 : 0),
    target: hottestProvince,
    choices: [{ rank: 1, security: -5 }, { renown: 2 }],
  },
  {
    id: 'big_deal',
    weight: (s) => (inPath(s, ['business'], 2) ? 1 : 0),
    target: home,
    choices: [{ funds: 30, unrest: 5 }, { renown: 3 }],
  },
];

export const CONQUEST_CARDS: readonly ConquestCard[] = [
  ...GRASSROOTS_CARDS,
  ...PATH_CARDS,
  {
    id: 'protest',
    weight: always,
    target: home,
    onDraw: raiseUnrest(10),
    choices: [
      { unrest: -12, funds: -8 },
      { support: -3, renown: 1 },
    ],
  },
  { id: 'donor', weight: always, target: home, choices: [{ funds: 20, renown: -3 }, { renown: 2 }] },
  {
    id: 'scandal',
    weight: (s) => (s.player.office === 'civilian' ? 0.3 : 1),
    target: home,
    choices: [{ funds: -15 }, { renown: -5, support: -3 }],
  },
  {
    id: 'media',
    weight: always,
    target: home,
    choices: [
      { renown: 5, funds: -5 },
      { renown: 3, security: -5 },
    ],
  },
  {
    id: 'union',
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
    weight: (s) => (s.player.party ? 1 : 0),
    target: home,
    choices: [{ support: 5, funds: -10 }, { renown: 1 }],
  },
  { id: 'harvest', weight: always, target: home, choices: [{ funds: 10 }, { support: 3 }] },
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
  {
    id: 'incursion',
    weight: (s) => (s.warMode && isLeader(s) ? 0.6 : 0),
    target: (s, rng) =>
      pick(
        stateProvinces(s, (_, id) => BORDER_PROVINCES.includes(id)),
        rng,
      ),
    onDraw: foreignIncursion,
    choices: [
      { funds: -10, renown: 3 },
      { renown: 5, security: -5 },
    ],
  },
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

export function drawConquestEvent(state: ConquestState): ConquestState {
  const [rng, next] = stepRng(state);
  const eligible = CONQUEST_CARDS.map((card) => ({
    card,
    weight: card.weight(state) * scenarioEventBias(state, card.id),
  })).filter(({ card, weight }) => weight > 0 && card.target(state, () => 0) !== null);
  const total = eligible.reduce((sum, { weight }) => sum + weight, 0);
  let roll = rng() * total;
  const chosen = eligible.find(({ weight }) => (roll -= weight) < 0) ?? eligible.at(-1)!;
  return triggerConquestEvent(next, chosen.card.id);
}

export function canChooseEventOption(state: ConquestState, choice: 0 | 1): boolean {
  const pending = state.pendingEvent;
  if (!pending || state.isOver) return false;
  const cost = getConquestCard(pending.cardId).choices[choice].funds ?? 0;
  return state.player.funds + Math.min(0, cost) >= 0;
}

export function resolveConquestEvent(state: ConquestState, choice: 0 | 1): ConquestState {
  const pending = state.pendingEvent!;
  const effect = getConquestCard(pending.cardId).choices[choice];
  const { player } = state;
  let next: ConquestState = { ...state, pendingEvent: null, player: shiftCareer(player, effect) };
  next = withProvince(next, pending.province, (p) => ({
    unrest: clamp(p.unrest + (effect.unrest ?? 0), 0, 100),
    support:
      effect.support && player.party ? shiftSupport(p.support, player.party, effect.support) : p.support,
  }));
  return next;
}
