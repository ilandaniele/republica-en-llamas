import { applyEffect } from '../../effects.js';
import { currentGovernment } from '../../politics/government.js';
import { holdsPresidency } from '../../presidency.js';
import { stepRng } from '../../support.js';
import type { ConquestState } from '../../types.js';
import { spotAt } from '../acts.js';
import { isCornered } from '../armies.js';
import { nextBill, voteBill } from '../congress.js';
import { dispatchState } from '../dispatch.js';
import { isWearyEnemy } from '../diplomacy.js';
import { CREEDS } from '../faith.js';
import { CITIES, PLACES, capitalCell, nearestProvince, terrainAt } from '../grid.js';
import { chooseTechnology, openTechnologies } from '../tech.js';
import { dealWorldCard, logWorld, placeUnit, unitsOf, updateWorld } from '../state.js';
import type { WorldError } from '../errors.js';
import type { WorldCard } from '../types.js';
import { AFFAIR_CARDS } from './affairs.js';
import { CRISIS_CARDS } from './crises.js';
import { ENCOUNTERS } from './encounters.js';
import type { WorldCardDefinition, WorldOption } from './types.js';

/** Picking the next project is a card with whatever the tree allows. */
export const TECH_CARD = 'tech_choice';
const TECH_OPTIONS = 3;

export const WORLD_CARDS: readonly WorldCardDefinition[] = [...ENCOUNTERS, ...CRISIS_CARDS, ...AFFAIR_CARDS];
const BY_ID = new Map(WORLD_CARDS.map((card) => [card.id, card]));
export const isWorldCardId = (id: unknown): id is string =>
  typeof id === 'string' && (id === TECH_CARD || BY_ID.has(id));

/** The cheapest inventions within reach, one per branch first. */
function techOptions(state: ConquestState): WorldOption[] {
  const open = [...openTechnologies(state)].sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
  const firsts = open.filter(({ branch }, i) => open.findIndex((other) => other.branch === branch) === i);
  return [...new Set([...firsts, ...open])]
    .slice(0, TECH_OPTIONS)
    .map(({ id }) => ({ id, apply: (next) => chooseTechnology(next, id) }));
}

export const worldOptions = (state: ConquestState, card: WorldCard): readonly WorldOption[] =>
  card.id === TECH_CARD ? techOptions(state) : BY_ID.get(card.id)!.options;

export const currentWorldCard = (state: ConquestState): WorldCard | null => state.world?.cards[0] ?? null;

export function worldOptionError(state: ConquestState, choice: number): WorldError | null {
  const card = currentWorldCard(state);
  if (!card) return 'no_card';
  const chosen = worldOptions(state, card)[choice];
  if (!chosen) return 'bad_choice';
  if (state.player.funds < -(chosen.effect?.funds ?? 0)) return 'needs_funds';
  return chosen.error?.(state, card) ?? null;
}

/** Answers the card on the table; a tech card with nothing left to choose is just put away. */
export function answerWorldCard(state: ConquestState, choice: number): ConquestState {
  const card = currentWorldCard(state)!;
  const chosen = worldOptions(state, card)[choice]!;
  const cleared = updateWorld(state, { cards: state.world!.cards.slice(1) });
  const province = chosen.isAtHome ? state.player.home : nearestProvince(card.cell);
  const felt = chosen.effect ? applyEffect(cleared, province, chosen.effect) : cleared;
  return chosen.apply?.(felt, card) ?? felt;
}

const SPOT_REST = 5;
const CARD_REST = 7;
const ROAD_CHANCE = 0.45;
const MAX_ENCOUNTERS = 2;
const ENCOUNTER_COUNT = 'encounters';

const wasDealtSince = (state: ConquestState, key: string, turns: number) =>
  state.turn - (state.world!.dealt[key] ?? -turns) < turns;

/** Someone or something waits where the player arrives: always in a place with a name, sometimes on the road. */
export function meetSomeone(state: ConquestState): ConquestState {
  const { cell } = state.world!.hero;
  const kind = spotAt(cell);
  const spot = { cell, kind, terrain: terrainAt(cell) };
  const [rng, rolled] = stepRng(state);
  const counter = `${ENCOUNTER_COUNT}:${state.turn}`;
  const met = state.world!.dealt[counter] ?? 0;
  const key = `cell:${cell}`;
  if (met >= MAX_ENCOUNTERS || wasDealtSince(state, key, SPOT_REST)) return state;
  if (!kind && rng() > ROAD_CHANCE) return rolled;
  const deck = ENCOUNTERS.filter(({ id }) => !wasDealtSince(rolled, id, CARD_REST))
    .map((card) => ({ id: card.id, weight: card.when!(rolled, spot) }))
    .filter(({ weight }) => weight > 0);
  if (!deck.length) return rolled;
  let left = rng() * deck.reduce((sum, { weight }) => sum + weight, 0);
  const { id } = deck.find(({ weight }) => (left -= weight) <= 0) ?? deck[0]!;
  const dealt = dealWorldCard(rolled, { id, cell });
  return updateWorld(dealt, { dealt: { ...dealt.world!.dealt, [key]: state.turn, [counter]: met + 1 } });
}

const RAID_CHANCE = 0.16;
const ANGRY = 42;

/** Armed groups help themselves to the state's arsenals; what answers them is the president's call. */
function dealRaid(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const isAngry =
    unitsOf(rolled, 'rebels').length > 0 ||
    Object.values(rolled.provinces).some(({ unrest }) => unrest > ANGRY);
  if (!isAngry || rng() > RAID_CHANCE) return rolled;
  const bases = PLACES.filter(({ kind }) => kind === 'base');
  const { cell, province } = bases[Math.floor(rng() * bases.length)]!;
  const isTank = rng() < 0.3;
  const raided = logWorld(
    placeUnit(rolled, cell, { type: isTank ? 'armor' : 'rebels', side: 'rebels', strength: 7 }),
    isTank ? 'tank_stolen' : 'arms_stolen',
    { province },
  );
  if (holdsPresidency(raided)) return dealWorldCard(raided, { id: isTank ? 'tank_raid' : 'arms_raid', cell });
  return dispatchState(raided, isTank ? 'infantry' : 'police', cell);
}

const FAITH_CHANCE = 0.2;
const FAITH_DECK = [
  'faith_temple',
  'faith_newcomers',
  'faith_festival',
  'faith_tension',
  'faith_official_movement',
];

/** Any community may be the one that grows, asks or celebrates. */
function dealFaith(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  if (!holdsPresidency(rolled) || rng() > FAITH_CHANCE) return rolled;
  const id = FAITH_DECK[Math.floor(rng() * FAITH_DECK.length)]!;
  const faith = CREEDS[Math.floor(rng() * CREEDS.length)]!;
  const { cell } = CITIES[Math.floor(rng() * CITIES.length)]!;
  if (wasDealtSince(rolled, id, CARD_REST) || rolled.world!.official === faith) return rolled;
  return dealWorldCard(rolled, { id, cell, faith });
}

const BILL_EVERY = 2;

/** The government sends a bill: a legislator votes it, everyone else reads how it went. */
function dealBill(state: ConquestState): ConquestState {
  if (holdsPresidency(state) || state.turn % BILL_EVERY || !currentGovernment(state)) return state;
  const [rng, rolled] = stepRng(state);
  const bill = nextBill(rolled, rng());
  const isLegislator = rolled.player.status === 'active' && rolled.player.office === 'diputado';
  return isLegislator
    ? dealWorldCard(rolled, { id: 'bill_vote', cell: capitalCell('02'), bill })
    : voteBill(rolled, { bill });
}

function dealWar(state: ConquestState): ConquestState {
  return state.world!.wars.reduce((next, war) => {
    const { nation, score, since } = war;
    const card = { cell: next.world!.hero.cell, nation };
    if (since === next.turn - 1) return dealWorldCard(next, { id: 'war_council', ...card });
    if (score <= -60) return dealWorldCard(next, { id: 'peace_dictated', ...card });
    const isTime = isWearyEnemy(war, next.turn) && !wasDealtSince(next, 'peace_offer', 4);
    return isTime ? dealWorldCard(next, { id: 'peace_offer', ...card }) : next;
  }, state);
}

/** What the turn opens with, the most urgent first; three cards at most. */
export function dealTurnCards(state: ConquestState): ConquestState {
  const { player, world } = state;
  const here = world!.hero.cell;
  let next = isCornered(state) ? dealWorldCard(state, { id: 'cornered', cell: here }) : state;
  if (holdsPresidency(next)) next = dealWar(next);
  if (player.status === 'active' && player.office === 'diputado' && !world!.chamber)
    next = dealWorldCard(next, { id: 'chamber_choice', cell: capitalCell('02') });
  next = dealBill(dealRaid(next));
  if (holdsPresidency(next) && !next.world!.research.current && openTechnologies(next).length)
    next = dealWorldCard(next, { id: TECH_CARD, cell: here });
  return dealFaith(next);
}
