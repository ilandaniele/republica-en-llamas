import { CONQUEST_PROVINCE_IDS } from '../constants.js';
import { shiftNation } from '../economy.js';
import { holdsPresidency } from '../presidency.js';
import { muster } from '../forces.js';
import { stepRng, withProvince } from '../support.js';
import type { ConquestState } from '../types.js';
import { atomOf } from './atom/state.js';
import { voteBill } from './congress.js';
import { BORDERING_NATIONS } from './grid.js';
import { NATIONS, WAR_RUNG, changeTies, nationOf, nationsNow, tiesWith, warmTo } from './nations.js';
import { isAtWarWith } from './battle.js';
import { hasTech } from './tech.js';
import { addScene, dealWorldCard, logWorld, unitsOf, updateWorld } from './state.js';
import type { WorldError } from './errors.js';
import type { War } from './types.js';

export type Diplomacy =
  'visit' | 'aid' | 'free_trade' | 'defense_pact' | 'loan' | 'escalate' | 'calm_down' | 'strike' | 'peace';
export const DIPLOMACY: readonly Diplomacy[] = [
  'visit',
  'aid',
  'free_trade',
  'defense_pact',
  'loan',
  'escalate',
  'calm_down',
  'strike',
  'peace',
];

export const DIPLOMACY_COST: Partial<Record<Diplomacy, number>> = {
  visit: 6,
  aid: 10,
  calm_down: 4,
  strike: 6,
};
const MIN_RELATION = { free_trade: 15, loan: 10, defense_pact: 45 } as const;
const CLASH_RUNG = 6;
/** Balance of a war from which a country in trouble signs whatever is on the table, and the turns it holds. */
const PEACE_SCORE = 15;
const WEARY_TURNS = 5;
/** What every point of a country's power adds to both: the great ones do not sit down so soon. */
const STUBBORNNESS = { score: 3, turns: 0.6 } as const;

const TREATY_BILL = { free_trade: 'free_trade', defense_pact: 'defense_pact', loan: 'foreign_loan' } as const;
const TREATY_KIND = { free_trade: 'trade', defense_pact: 'defense', loan: 'loan' } as const;

function treatyError(
  state: ConquestState,
  nation: string,
  kind: keyof typeof TREATY_BILL,
): WorldError | null {
  const { relation, tension, treaties } = tiesWith(state, nation);
  if (treaties.includes(TREATY_KIND[kind])) return 'has_treaty';
  const eased = hasTech(state, 'diplomatic_corps') ? 8 : 0;
  return tension > 1 || relation + eased < MIN_RELATION[kind] ? 'cold_relation' : null;
}

/** A strike needs something that reaches: drones, or a ship at sea. */
const canReachAbroad = (state: ConquestState): boolean =>
  unitsOf(state, 'state').some(({ type }) => ['drone', 'swarm', 'warship', 'submarine'].includes(type));

export function isWearyEnemy({ nation, score, since }: War, turn: number): boolean {
  const { power } = nationOf(nation);
  const isBeaten = score >= PEACE_SCORE + power * STUBBORNNESS.score;
  return isBeaten || (turn - since >= WEARY_TURNS + power * STUBBORNNESS.turns && score > -PEACE_SCORE);
}

const warWith = (state: ConquestState, nation: string): War | undefined =>
  state.world!.wars.find((war) => war.nation === nation);

function peaceError(war: War | undefined, turn: number): WorldError | null {
  if (!war) return 'not_at_war';
  return isWearyEnemy(war, turn) ? null : 'unwilling';
}

/** Threats and attacks on the same country, once a turn. */
const HARSH: readonly Diplomacy[] = ['escalate', 'strike'];
const harshKey = (nation: string): string => `harsh:${nation}`;

function strikeError(state: ConquestState, tension: number): WorldError | null {
  if (tension < CLASH_RUNG) return 'wrong_rung';
  return canReachAbroad(state) ? null : 'no_reach';
}

export function diplomacyError(state: ConquestState, nation: string, move: Diplomacy): WorldError | null {
  if (!holdsPresidency(state)) return 'not_president';
  if (state.player.funds < (DIPLOMACY_COST[move] ?? 0)) return 'needs_funds';
  if (HARSH.includes(move) && state.world!.dealt[harshKey(nation)] === state.turn) return 'not_ready';
  const war = warWith(state, nation);
  const { tension } = tiesWith(state, nation);
  if (move === 'peace') return peaceError(war, state.turn);
  if (move === 'strike') return strikeError(state, tension);
  if (war) return 'at_war';
  switch (move) {
    case 'visit':
    case 'aid':
      return tension >= 4 ? 'wrong_rung' : null;
    case 'calm_down':
      return tension === 0 ? 'wrong_rung' : null;
    case 'escalate':
      return null;
    default:
      return treatyError(state, nation, move);
  }
}

/** The world takes sides: whoever is close to a country cools towards the one that threatens it. */
function worldReacts(state: ConquestState, nation: string, delta: number): ConquestState {
  const { lean } = nationOf(nation);
  return NATIONS.filter((other) => other.id !== nation && other.lean === lean && other.power >= 6).reduce(
    (next, { id }) => warmTo(next, id, delta),
    state,
  );
}

export function startWar(state: ConquestState, nation: string): ConquestState {
  if (isAtWarWith(state, nation)) return state;
  const broken = changeTies(state, nation, () => ({ tension: WAR_RUNG, relation: -100, treaties: [] }));
  const wars = [...broken.world!.wars, { nation, since: state.turn, score: 0 }];
  const cards = broken.world!.cards.filter(
    (card) => card.nation !== nation || !card.id.startsWith('nation_'),
  );
  const shaken = shiftNation(updateWorld(broken, { wars, cards }), { dollar: 5, markets: -8, unrest: 3 });
  return logWorld(shaken, 'war_declared', { nation });
}

/** One rung up the ladder; the last one is war, and only peace leaves it. */
export function escalate(state: ConquestState, nation: string): ConquestState {
  if (isAtWarWith(state, nation)) return state;
  const { tension } = tiesWith(state, nation);
  if (tension + 1 >= WAR_RUNG) return worldReacts(startWar(state, nation), nation, -12);
  const climbed = changeTies(state, nation, ({ relation }) => ({
    tension: tension + 1,
    relation: relation - 7 - tension * 2,
    ...(tension + 1 >= 3 && { treaties: [] }),
  }));
  const priced = tension + 1 === 3 ? shiftNation(climbed, { dollar: 1, markets: -2 }) : climbed;
  return logWorld(priced, 'escalated', { nation });
}

export function calmDown(state: ConquestState, nation: string, rungs = 1, warmth = 8): ConquestState {
  if (isAtWarWith(state, nation)) return state;
  const calmer = changeTies(state, nation, ({ tension, relation }) => ({
    tension: Math.max(0, tension - rungs),
    relation: relation + warmth,
  }));
  return logWorld(calmer, 'calmed', { nation });
}

export function strikeAbroad(state: ConquestState, nation: string): ConquestState {
  const [rng, rolled] = stepRng(state);
  const damage = 8 + Math.floor(rng() * 10) + (hasTech(state, 'satellites') ? 5 : 0);
  const told = logWorld(rolled, 'struck', { nation });
  if (!isAtWarWith(state, nation)) return worldReacts(escalate(told, nation), nation, -6);
  const wars = told.world!.wars.map((war) =>
    war.nation === nation ? { ...war, score: Math.min(100, war.score + damage) } : war,
  );
  const { cell } = state.world!.hero;
  return addScene(updateWorld(told, { wars }), { kind: 'shot', from: cell, at: cell });
}

const FRIEND_RELATION = 30;

/** The country closest to Argentina joins it against another, if any is close enough. */
export function rallyAlly(state: ConquestState, enemy: string): ConquestState {
  const { nations } = state.world!;
  const ally = Object.keys(nations)
    .filter((id) => id !== enemy && !isAtWarWith(state, id) && !nations[id]!.treaties.includes('defense'))
    .filter((id) => nations[id]!.relation >= FRIEND_RELATION)
    .sort((a, b) => nations[b]!.relation - nations[a]!.relation || a.localeCompare(b))[0];
  if (!ally) return state;
  const joined = changeTies(state, ally, ({ treaties }) => ({ treaties: [...treaties, 'defense'] }));
  return logWorld(joined, 'ally_joined', { nation: ally });
}

const FREED_GARRISON = 3;

/** With no war left, the cities a foreign army still held go back to the state. */
function freeCities(state: ConquestState): ConquestState {
  if (state.world!.wars.length) return state;
  return CONQUEST_PROVINCE_IDS.filter((id) => state.provinces[id]!.force === 'foreign').reduce(
    (next, id) => withProvince(next, id, (p) => ({ force: 'state', ...muster(p, FREED_GARRISON, 'army') })),
    state,
  );
}

/** Beating a great power is worth more than bullying a small one; losing hurts the same against any. */
const spoilsOf = (score: number, nation: string): number =>
  Math.round(score > 0 ? (score * nationOf(nation).power) / 100 : score / 10);

/** The guns stop: foreign troops go home and the country breathes, or swallows the terms it was given. */
export function signPeace(state: ConquestState, nation: string): ConquestState {
  const score = warWith(state, nation)?.score ?? 0;
  const world = state.world!;
  const quiet = updateWorld(state, {
    wars: world.wars.filter((war) => war.nation !== nation),
    units: world.units.filter((unit) => unit.nation !== nation),
  });
  const settled = changeTies(freeCities(quiet), nation, () => ({ tension: 2, relation: -25 }));
  const spoils = spoilsOf(score, nation);
  const felt = shiftNation(settled, {
    approval: spoils,
    reserves: spoils,
    dollar: -spoils / 2,
    unrest: score >= 0 ? -5 : 2,
  });
  return logWorld(felt, 'peace_signed', { nation });
}

export function conductDiplomacy(before: ConquestState, nation: string, move: Diplomacy): ConquestState {
  const { player, world, turn } = before;
  const state = HARSH.includes(move)
    ? updateWorld(before, { dealt: { ...world!.dealt, [harshKey(nation)]: turn } })
    : before;
  const cost = DIPLOMACY_COST[move] ?? 0;
  const paid = cost ? { ...state, player: { ...player, funds: player.funds - cost } } : state;
  switch (move) {
    case 'visit':
      return warmTo(paid, nation, hasTech(state, 'diplomatic_corps') ? 18 : 12);
    case 'aid':
      return warmTo(paid, nation, 20);
    case 'free_trade':
    case 'defense_pact':
    case 'loan':
      return voteBill(paid, { bill: TREATY_BILL[move], nation });
    case 'escalate':
      return escalate(paid, nation);
    case 'calm_down':
      return calmDown(paid, nation);
    case 'strike':
      return strikeAbroad(paid, nation);
    case 'peace':
      return signPeace(paid, nation);
  }
}

/** A quarrel from this rung on does not forget by itself. */
const GRUDGE_RUNG = 3;
const FORGET_EVERY = 12;

/** Relations slip back to indifference, and a small argument nobody feeds dies down. */
export function runRelations(state: ConquestState): ConquestState {
  const nations = Object.fromEntries(
    Object.entries(state.world!.nations).map(([id, ties]) => {
      const anchor = ties.treaties.length * 15;
      const relation = ties.relation + Math.sign(anchor - ties.relation);
      const cools =
        !isAtWarWith(state, id) &&
        ties.tension > 0 &&
        ties.tension < GRUDGE_RUNG &&
        state.turn % FORGET_EVERY === 0;
      return [id, { ...ties, relation, tension: cools ? ties.tension - 1 : ties.tension }];
    }),
  );
  return updateWorld(state, { nations });
}

type Approach = readonly (readonly [upTo: number, card: string])[];

/** What a country brings, from the hottest rung down: each card up to its share of luck. */
const QUARRELS: readonly { from: number; cards: Approach }[] = [
  {
    from: 6,
    cards: [
      [0.4, 'nation_declares_war'],
      [0.75, 'nation_clash'],
      [1, 'nation_hotline'],
    ],
  },
  {
    from: 5,
    cards: [
      [0.6, 'nation_ultimatum'],
      [1, 'nation_hotline'],
    ],
  },
  {
    from: 3,
    cards: [
      [0.55, 'nation_sanctions'],
      [1, 'nation_hotline'],
    ],
  },
  {
    from: 1,
    cards: [
      [0.5, 'nation_complaint'],
      [1, 'nation_spy'],
    ],
  },
];
/** What one at peace brings, by how much it likes Argentina. */
const FRIENDSHIPS: readonly { from: number; cards: Approach }[] = [
  {
    from: 40,
    cards: [
      [0.35, 'nation_asks_strike'],
      [0.7, 'nation_base'],
      [1, 'nation_trade_offer'],
    ],
  },
  {
    from: 10,
    cards: [
      [0.45, 'nation_trade_offer'],
      [0.75, 'nation_loan_offer'],
      [1, 'nation_disaster'],
    ],
  },
  {
    from: -100,
    cards: [
      [0.35, 'nation_disaster'],
      [0.6, 'nation_complaint'],
      [0.8, 'nation_spy'],
      [1, 'nation_trade_offer'],
    ],
  },
];

/** The card each country puts on the president's desk depends on how it feels and how far the quarrel went. */
function approachCard(relation: number, tension: number, luck: number): string {
  const { cards } =
    QUARRELS.find(({ from }) => tension >= from) ?? FRIENDSHIPS.find(({ from }) => relation >= from)!;
  return cards.find(([upTo]) => luck < upTo)![1];
}

/** How much more each rung makes a country speak up. */
const TENSE_WEIGHT = 200;

/** Powerful countries, neighbours and whoever already has a story with Argentina speak up the most. */
function speaker(state: ConquestState, luck: number): string {
  const weights = nationsNow(state).map(({ id, power }) => {
    const { tension, relation } = tiesWith(state, id);
    const near = BORDERING_NATIONS.includes(id) ? 8 : 0;
    return {
      id,
      weight:
        isAtWarWith(state, id) || atomOf(state).lost.includes(id)
          ? 0
          : power ** 1.6 + near + tension * TENSE_WEIGHT + Math.abs(relation) / 5,
    };
  });
  let left = luck * weights.reduce((sum, { weight }) => sum + weight, 0);
  return weights.find(({ weight }) => (left -= weight) <= 0)?.id ?? 'br';
}

const LOST_SCORE = -60;
const LONG_WAR = 12;

/** Whether an enemy already dictates the terms. */
export const isLosing = ({ score }: War): boolean => score <= LOST_SCORE;

/** The computer's president signs when the enemy is willing, when all is lost or when it drags on. */
function endWars(state: ConquestState): ConquestState {
  return state
    .world!.wars.filter(
      (war) => isWearyEnemy(war, state.turn) || isLosing(war) || state.turn - war.since >= LONG_WAR,
    )
    .reduce((next, { nation }) => signPeace(next, nation), state);
}

const NATION_CARD_CHANCE = 0.62;
const CARD_REST = 5;

/** One country a turn acts on what it wants. The computer's president deals with it alone. */
export function runNations(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(holdsPresidency(state) ? state : endWars(state));
  if (rng() > NATION_CARD_CHANCE) return rolled;
  const nation = speaker(rolled, rng());
  const { relation, tension } = tiesWith(rolled, nation);
  const id = approachCard(relation, tension, rng());
  const others = nationsNow(rolled).filter((other) => other.id !== nation);
  const rival = others[Math.floor(rng() * others.length)]!.id;
  if (holdsPresidency(rolled)) {
    const isRecent = rolled.turn - (rolled.world!.dealt[id] ?? -CARD_REST) < CARD_REST && tension < 5;
    if (isRecent) return rolled;
    return dealWorldCard(rolled, { id, cell: rolled.world!.hero.cell, nation, rival });
  }
  return settleAlone(rolled, nation, id, rng());
}

/** Chance that the president of the computer and a country trade threats: the strong bow less, and old grudges feed it. */
function temper(state: ConquestState, nation: string): number {
  const { relation, tension } = tiesWith(state, nation);
  return 0.34 + nationOf(nation).power * 0.035 + Math.max(0, -relation) / 300 + tension * 0.03;
}

/** What the president of the computer does with a card the player never sees. */
function settleAlone(state: ConquestState, nation: string, card: string, luck: number): ConquestState {
  const isHeated = luck < temper(state, nation);
  switch (card) {
    case 'nation_trade_offer':
      return tiesWith(state, nation).treaties.includes('trade') || luck < 0.5
        ? warmTo(state, nation, 3)
        : voteBill(state, { bill: 'free_trade', nation });
    case 'nation_complaint':
    case 'nation_spy':
      return isHeated ? escalate(state, nation) : calmDown(state, nation, 1, 4);
    case 'nation_sanctions':
    case 'nation_ultimatum':
      return isHeated ? escalate(state, nation) : calmDown(state, nation, 1, 6);
    case 'nation_clash':
    case 'nation_declares_war':
      return isHeated ? escalate(state, nation) : calmDown(state, nation, 2);
    default:
      return warmTo(state, nation, luck < 0.5 ? 6 : -4);
  }
}
