import { describe, expect, it } from 'vitest';
import { CAREER_START_OFFICES } from '../career.js';
import { HISTORICAL_SCENARIOS, PRESIDENTIAL_ELECTION_TURN } from '../constants.js';
import { ALL_CARDS, eligibleCards, getCard } from '../events/index.js';
import { drawNextCard, initGame } from '../gameLoop.js';
import { partyForPresident } from '../parties.js';
import { PRESIDENT_IDS } from '../presidents.js';
import { endTurn, resolveTurn } from '../run.js';
import type { EventCard, GameState, ScenarioId } from '../types.js';
import {
  applyWorldEffect,
  COUNTRIES,
  meetsWorldCondition,
  tickWorld,
  type CountryId,
  type WorldEffect,
  type WorldState,
} from '../world/index.js';

const CAMPAIGN_TURN = PRESIDENTIAL_ELECTION_TURN - 4;
const SCENARIO_FLAG = 'scenario_';

/** Turns when the deck decides, rather than the calendar: different seeds draw different cards. */
const DECK_TURNS = Array.from({ length: CAMPAIGN_TURN - 1 }, (_, index) => index + 1).filter((turn) => {
  const drawn = [1, 2, 3, 4, 5].map((seed) => drawNextCard({ ...initGame('normal', seed), turn }).id);
  return new Set(drawn).size > 1;
});

/** Every card of a full term under a president whose numbers never collapse. */
function cardsOfFullTerm(): EventCard[] {
  const { political, economic } = initGame('easy', 1);
  const cards: EventCard[] = [];
  let state = initGame('easy', 1);
  while (!state.isGameOver) {
    const steady = { ...state, political, economic, activeCrises: [] };
    const card = drawNextCard(steady);
    cards.push(card);
    const decision = card.isLaw
      ? { kind: 'congress' as const, cardId: card.id, decisions: { actions: [], swingChoices: [] } }
      : { kind: 'choice' as const, cardId: card.id, choiceIndex: 0 };
    state = endTurn(resolveTurn(steady, card, decision).state);
  }
  return cards;
}

function careerCards(): EventCard[] {
  return CAREER_START_OFFICES.flatMap((office) => {
    const state = initGame('normal', 1, 'es', undefined, undefined, office);
    return [1, 2, 3, 4, 5, 6].map((officeTurn) =>
      drawNextCard({ ...state, career: { ...state.career!, officeTurn } }),
    );
  });
}

function worldEffects(cards: EventCard[]): WorldEffect[] {
  return cards.flatMap((card) => card.choices.flatMap(({ effects }) => effects.world ?? []));
}

/** Relations after taking, on every card, the choice that moves each country furthest in one direction. */
function extremeRelations(cards: EventCard[], pick: typeof Math.min): Partial<Record<CountryId, number>> {
  const total = (country: CountryId) =>
    cards.reduce(
      (sum, card) =>
        sum + pick(0, ...card.choices.map((c) => c.effects.world?.relationDeltas?.[country] ?? 0)),
      0,
    );
  return Object.fromEntries(COUNTRIES.map((country) => [country, total(country)]));
}

/** The country after most of a term on the edge of collapse, with an uncontrolled pandemic. */
function countryInRuins(): WorldState {
  const start = applyWorldEffect(initGame('normal', 1), { startPandemic: true, pandemicPolicy: 'open' });
  const political = { ...start.political, socialStability: 10 };
  const economic = { ...start.economic, gdpGrowth: -5 };
  return DECK_TURNS.reduce<GameState>(
    (state, turn) => tickWorld({ ...state, turn, political, economic }),
    start,
  ).world!;
}

const RUINS = countryInRuins();

function worldFor(card: EventCard, base: GameState, reachable: EventCard[]): WorldState | undefined {
  const condition = card.requiredWorld;
  if (!condition || meetsWorldCondition(base.world, condition)) return base.world;
  const others = reachable.filter(({ id }) => id !== card.id);
  const effects: WorldEffect[] = [
    ...worldEffects(others),
    { relationDeltas: extremeRelations(others, Math.min) },
    { relationDeltas: extremeRelations(others, Math.max) },
  ];
  const worlds = [RUINS, ...effects.map((effect) => applyWorldEffect(base, effect).world!)];
  return worlds.find((world) => meetsWorldCondition(world, condition));
}

function scenarioOf(card: EventCard): ScenarioId | undefined {
  const scenario = card.requiredFlags?.find((flag) => flag.startsWith(SCENARIO_FLAG));
  const id = scenario?.slice(SCENARIO_FLAG.length);
  return id && Object.hasOwn(HISTORICAL_SCENARIOS, id) ? (id as ScenarioId) : undefined;
}

function charactersWithFlags({ characters }: GameState, reachable: EventCard[], forbidden: string[]) {
  return characters.map((character, index) => {
    const earned = reachable.flatMap(({ memoryFlagAdded, characterId }) =>
      memoryFlagAdded && (characterId ? characterId === character.id : index === 0) ? [memoryFlagAdded] : [],
    );
    const memoryFlags = [...character.memoryFlags, ...earned].filter((flag) => !forbidden.includes(flag));
    return { ...character, memoryFlags };
  });
}

/** The most favourable state for a card that the already reachable cards can lead to. */
function bestStateFor(card: EventCard, reachable: EventCard[]): GameState | undefined {
  const president =
    card.requiredPresident ?? PRESIDENT_IDS.find((id) => partyForPresident(id) === card.requiredParty);
  const base = initGame(card.minDifficulty ?? 'normal', 1, 'es', scenarioOf(card), president);
  const world = worldFor(card, base, reachable);
  const turn = DECK_TURNS.filter((t) => t >= (card.minTurn ?? 1) && t <= (card.maxTurn ?? Infinity)).at(-1);
  if (!world || turn === undefined) return undefined;
  const { requiredChoice, requiredCrisis } = card;
  const parent = requiredChoice && reachable.find(({ id }) => id === requiredChoice.cardId);
  const choiceIndex = requiredChoice?.choiceIndexes.find((index) => parent?.choices[index]);
  return {
    ...base,
    turn,
    world,
    political: { ...base.political, presidentialSecurity: 0 },
    characters: charactersWithFlags(base, reachable, card.forbiddenFlags ?? []),
    activeCrises: requiredCrisis
      ? [{ type: requiredCrisis, startTurn: 1, turnsActive: 0, turnsToResolve: 5, resolved: false }]
      : [],
    history:
      parent && choiceIndex !== undefined
        ? [{ turn: parent.minTurn ?? 1, cardId: parent.id, choiceIndex, effectsApplied: {} }]
        : [],
  };
}

function canBeDealt(card: EventCard, reachable: EventCard[]): boolean {
  if (card.weight <= 0) return false;
  const state = bestStateFor(card, reachable);
  return state !== undefined && eligibleCards(state).includes(card);
}

function unreachableCards(): string[] {
  const reachable = new Set([...cardsOfFullTerm(), ...careerCards()].map(({ id }) => getCard(id)));
  let pending = ALL_CARDS.filter((card) => !reachable.has(card));
  let found: EventCard[];
  do {
    const known = [...reachable];
    found = pending.filter((card) => canBeDealt(card, known));
    found.forEach((card) => reachable.add(card));
    pending = pending.filter((card) => !reachable.has(card));
  } while (found.length > 0);
  return pending.map(({ id }) => id);
}

describe('card reachability', () => {
  it('can deal every card in some run', () => {
    expect(unreachableCards()).toEqual([]);
  });
});
