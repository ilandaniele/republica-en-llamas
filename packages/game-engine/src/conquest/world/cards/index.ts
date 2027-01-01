import { byText } from '../../../utils.js';
import { applyEffect } from '../../effects.js';
import { currentGovernment } from '../../politics/government.js';
import { holdsPresidency } from '../../presidency.js';
import { stepRng } from '../../support.js';
import type { ConquestState } from '../../types.js';
import { spotAt } from '../spots.js';
import { isRuin, shiftAtom, standingCities } from '../atom/state.js';
import { isCornered } from '../armies.js';
import { nextBill, voteBill } from '../congress.js';
import { dispatchState } from '../dispatch.js';
import { calmDown, escalate, isLosing, isWearyEnemy } from '../diplomacy.js';
import { CREEDS } from '../faith.js';
import { PLACES, capitalCell, foreignCityAt, nearestProvince, terrainAt } from '../grid.js';
import { warmTo } from '../nations.js';
import { closeStory, openStories, openStory } from '../stories.js';
import { addScience, chooseTechnology, openTechnologies } from '../tech.js';
import { isInside, shiftJail } from '../jail.js';
import { isDesperate } from '../money.js';
import { dealWorldCard, logWorld, placeUnit, unitsOf, updateWorld } from '../state.js';
import type { Technology } from '../tech.js';
import type { WorldError } from '../errors.js';
import type { Chamber, OpenStory, WorldCard } from '../types.js';
import { isHeroAbroad, nationHere, shiftAbroad } from '../abroad/state.js';
import { AFFAIR_CARDS } from './affairs.js';
import { ATOM_CARDS } from './atom/index.js';
import { CRISIS_CARDS } from './crises.js';
import { TECH_CARD, answerCost, withPass } from './duty.js';
import { ENCOUNTERS as PEOPLE } from './encounters.js';
import { FLASHPOINT_CARDS } from './globe.js';
import { ABROAD_ENCOUNTERS, ABROAD_MOMENTS, ABROAD_TURNING_POINTS } from './moments/abroad.js';
import { MOMENTS } from './moments/index.js';
import { JAIL_GATE } from './moments/prison.js';
import { STORY_CARDS } from './stories.js';
import { ROBBERY_CARD, ROBBERY_OPTIONS } from '../robbery.js';
import { TRADE_ENCOUNTERS } from './trades.js';
import type { WorldCardDefinition, WorldOption } from './types.js';

export { TECH_CARD, answerCost, mustAnswer } from './duty.js';

/** Everyone the player may run into by going somewhere. */
export const ENCOUNTERS: readonly WorldCardDefinition[] = [...PEOPLE, ...TRADE_ENCOUNTERS];

const TECH_OPTIONS = 3;

export const WORLD_CARDS: readonly WorldCardDefinition[] = [
  ...ENCOUNTERS,
  ...ABROAD_ENCOUNTERS,
  ...ABROAD_MOMENTS,
  ...ABROAD_TURNING_POINTS,
  ...CRISIS_CARDS,
  ...AFFAIR_CARDS,
  ...FLASHPOINT_CARDS,
  ...MOMENTS,
  ...STORY_CARDS,
  ...ATOM_CARDS,
  { id: ROBBERY_CARD, options: ROBBERY_OPTIONS },
  JAIL_GATE,
];
/** The cards that only come up as the consequence of an answer. */
export const STORY_IDS: readonly string[] = STORY_CARDS.map(({ id }) => id);
const BY_ID = new Map(WORLD_CARDS.map((card) => [card.id, card]));
export const isWorldCardId = (id: unknown): id is string =>
  typeof id === 'string' && (id === TECH_CARD || BY_ID.has(id));

/** The cheapest inventions within reach, one per branch first and those of the bomb last. */
function techOptions(state: ConquestState): WorldOption[] {
  const isAtomic = ({ branch }: Technology) => Number(branch === 'atomic');
  const open = openTechnologies(state).sort(
    (a, b) => isAtomic(a) - isAtomic(b) || a.cost - b.cost || byText(a.id, b.id),
  );
  const firsts = open.filter(({ branch }, i) => open.findIndex((other) => other.branch === branch) === i);
  return [...new Set([...firsts, ...open])]
    .slice(0, TECH_OPTIONS)
    .map(({ id }) => ({ id, apply: (next) => chooseTechnology(next, id) }));
}

export const worldOptions = (state: ConquestState, card: WorldCard): readonly WorldOption[] =>
  withPass(card.id, card.id === TECH_CARD ? techOptions(state) : BY_ID.get(card.id)!.options);

export const currentWorldCard = (state: ConquestState): WorldCard | null => state.world?.cards[0] ?? null;

export function worldOptionError(state: ConquestState, choice: number): WorldError | null {
  const card = currentWorldCard(state);
  if (!card) return 'no_card';
  const chosen = worldOptions(state, card)[choice];
  if (!chosen) return 'bad_choice';
  if (state.actionPoints < answerCost(card.id, chosen)) return 'no_action_points';
  if (state.player.funds < -(chosen.effect?.funds ?? 0)) return 'needs_funds';
  return chosen.error?.(state, card) ?? null;
}

/** Answers the card on the table and brings the next one up. */
export function answerWorldCard(state: ConquestState, choice: number): ConquestState {
  const card = currentWorldCard(state)!;
  const chosen = worldOptions(state, card)[choice]!;
  const cleared = updateWorld(state, { cards: state.world!.cards.slice(1) });
  const province = chosen.isAtHome ? state.player.home : nearestProvince(card.cell);
  const felt = chosen.effect ? applyEffect(cleared, province, chosen.effect) : cleared;
  const settled = settleTies(felt, card, chosen);
  const learned = chosen.science ? addScience(settled, chosen.science) : settled;
  const moved = chosen.atom ? shiftAtom(learned, chosen.atom) : learned;
  const known = chosen.abroad ? shiftAbroad(moved, card.nation!, chosen.abroad) : moved;
  const served = chosen.jail ? shiftJail(known, chosen.jail) : known;
  const done = chosen.apply?.(served, card) ?? served;
  const sent = chosen.sends ? dispatchState(done, chosen.sends, card.cell) : done;
  return chosen.leadsTo ? openStory(sent, card, chosen.leadsTo) : sent;
}

/** What the answer does to the country the card names. */
function settleTies(
  state: ConquestState,
  { nation }: WorldCard,
  { ties, tension }: WorldOption,
): ConquestState {
  if (!nation) return state;
  const warmed = ties ? warmTo(state, nation, ties) : state;
  if (!tension) return warmed;
  return tension > 0 ? escalate(warmed, nation) : calmDown(warmed, nation, -tension);
}

const SPOT_REST = 5;
const CARD_REST = 9;
const ROAD_CHANCE = 0.45;
const MAX_ENCOUNTERS = 2;
const ENCOUNTER_COUNT = 'encounters';

const wasDealtSince = (state: ConquestState, key: string, turns: number) =>
  state.turn - (state.world!.dealt[key] ?? -turns) < turns;

function pickWeighted<T extends { weight: number }>(items: readonly T[], luck: number): T {
  let left = luck * items.reduce((sum, { weight }) => sum + weight, 0);
  return items.find(({ weight }) => (left -= weight) <= 0) ?? items[0]!;
}

/** Puts the end of a story on the table; one that no longer concerns the player is forgotten. */
function tellStory(state: ConquestState, story: OpenStory): ConquestState {
  const { card, since: _since, due: _due, ...about } = story;
  const closed = closeStory(state, story);
  return (BY_ID.get(card)!.fits?.(state) ?? true) ? dealWorldCard(closed, { id: card, ...about }) : closed;
}

/** Cards a turn can open with. */
export const MAX_TURN_CARDS = 2;

/** News of the oldest thing the player started, once its time comes; it waits for a turn with room. */
function hearNews(state: ConquestState): ConquestState {
  const ripe = openStories(state).find(({ due }) => due <= state.turn);
  const hasRoom = state.world!.cards.length < MAX_TURN_CARDS;
  return ripe && hasRoom ? tellStory(state, ripe) : state;
}

/** Someone or something waits where the player arrives: always in a place with a name, sometimes on the road. */
export function meetSomeone(state: ConquestState): ConquestState {
  const { cell } = state.world!.hero;
  const waiting = openStories(state).find((story) => story.cell === cell && story.since < state.turn);
  if (waiting) return tellStory(state, waiting);
  const kind = isRuin(state, cell) ? null : spotAt(cell);
  const nation = nationHere(state);
  const spot = { cell, kind, terrain: terrainAt(cell) };
  const [rng, rolled] = stepRng(state);
  const counter = `${ENCOUNTER_COUNT}:${state.turn}`;
  const met = state.world!.dealt[counter] ?? 0;
  const key = `cell:${cell}`;
  if (met >= MAX_ENCOUNTERS || wasDealtSince(state, key, SPOT_REST)) return state;
  if (!kind && !foreignCityAt(cell) && rng() > ROAD_CHANCE) return rolled;
  const deck = (nation ? ABROAD_ENCOUNTERS : ENCOUNTERS)
    .filter(({ id }) => !wasDealtSince(rolled, id, CARD_REST))
    .map((card) => ({ id: card.id, weight: card.when!(rolled, spot) }))
    .filter(({ weight }) => weight > 0);
  if (!deck.length) return rolled;
  const { id } = pickWeighted(deck, rng());
  const dealt = dealWorldCard(rolled, { id, cell, ...(nation && { nation }) });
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
  const cities = standingCities(rolled);
  const { cell } = cities[Math.floor(rng() * cities.length)]!;
  if (wasDealtSince(rolled, id, CARD_REST) || rolled.world!.official === faith) return rolled;
  return dealWorldCard(rolled, { id, cell, faith });
}

const BILL_EVERY = 2;

/** The chamber where the player has a seat of their own. */
function seatedIn({ player: { status, office } }: ConquestState): Chamber | null {
  if (status !== 'active') return null;
  return office === 'diputado' ? 'diputados' : office === 'senador' ? 'senado' : null;
}

/** The government sends a bill: a legislator votes it, everyone else reads how it went. */
function dealBill(state: ConquestState): ConquestState {
  if (holdsPresidency(state) || state.turn % BILL_EVERY || !currentGovernment(state)) return state;
  const [rng, rolled] = stepRng(state);
  const bill = nextBill(rolled, rng());
  return seatedIn(rolled)
    ? dealWorldCard(rolled, { id: 'bill_vote', cell: capitalCell('02'), bill })
    : voteBill(rolled, { bill });
}

function dealWar(state: ConquestState): ConquestState {
  return state.world!.wars.reduce((next, war) => {
    const { nation, since } = war;
    const card = { cell: next.world!.hero.cell, nation };
    if (since === next.turn - 1) return dealWorldCard(next, { id: 'war_council', ...card });
    if (isLosing(war)) return dealWorldCard(next, { id: 'peace_dictated', ...card });
    const isTime = isWearyEnemy(war, next.turn) && !wasDealtSince(next, 'peace_offer', 4);
    return isTime ? dealWorldCard(next, { id: 'peace_offer', ...card }) : next;
  }, state);
}

const FIRST_TIMES = new Set([
  ...MOMENTS.filter(({ isOnce }) => isOnce).map(({ id }) => id),
  'atom_physicists',
]);
/** Whether the game remembers for good that a card came up. */
export const isFirstTime = (id: string): boolean => FIRST_TIMES.has(id);

const canComeUp = (state: ConquestState, id: string) =>
  isFirstTime(id) ? state.world!.dealt[id] === undefined : !wasDealtSince(state, id, CARD_REST);

/** Someone with nothing to eat, or nothing to do all day, has things happen to them. */
function momentChance(state: ConquestState): number {
  if (isInside(state)) return 0.95;
  if (isHeroAbroad(state)) return 0.6;
  if (holdsPresidency(state)) return 0.35;
  return isDesperate(state) ? 0.8 : 0.45;
}

/** With nothing else on the table, the state of the country, the office or the column has something to say. */
function dealMoment(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  if (rolled.world!.cards.length || rng() > momentChance(rolled)) return rolled;
  const isVisitor = isHeroAbroad(rolled) && !holdsPresidency(rolled);
  const deck = (isVisitor ? ABROAD_MOMENTS : MOMENTS)
    .filter((moment) => !!moment.isInside === isInside(rolled) && canComeUp(rolled, moment.id))
    .flatMap(({ id, arise }) => {
      const occasion = arise(rolled);
      return occasion ? [{ id, ...occasion }] : [];
    });
  if (!deck.length) return rolled;
  const { weight: _weight, ...card } = pickWeighted(deck, rng());
  return dealWorldCard(rolled, card);
}

/** What the turn opens with, the most urgent first. */
export function dealTurnCards(state: ConquestState): ConquestState {
  if (isInside(state)) return dealMoment(dealRaid(state));
  const { world } = state;
  const here = world!.hero.cell;
  let next = isCornered(state) ? dealWorldCard(state, { id: 'cornered', cell: here }) : state;
  if (holdsPresidency(next)) next = dealWar(next);
  const chamber = seatedIn(next);
  if (chamber && world!.chamber !== chamber) next = updateWorld(next, { chamber });
  next = dealBill(dealRaid(next));
  if (holdsPresidency(next) && !next.world!.research.current && openTechnologies(next).length)
    next = dealWorldCard(next, { id: TECH_CARD, cell: here });
  return dealMoment(dealFaith(hearNews(next)));
}
