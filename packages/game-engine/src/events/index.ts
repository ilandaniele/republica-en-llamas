import type { EventCard, GameState, CrisisType, Difficulty } from '../types.js';
import { CARD_COOLDOWN_TURNS, CARD_WEIGHT_DECAY_WINDOW, SCENARIO_ARCS } from '../constants.js';
import { POLITICAL_CARDS, POLITICAL_CHAINED_CARDS } from './political.js';
import { ECONOMIC_CARDS, ECONOMIC_CHAINED_CARDS } from './economic.js';
import { SOCIAL_CARDS, SOCIAL_CHAINED_CARDS } from './social.js';
import { INTERNATIONAL_CARDS } from './international.js';
import { CRISIS_CARDS } from './crisis/index.js';
import { CHARACTER_CARDS } from './characters.js';
import { LIFELINE_CARDS } from './lifelines.js';
import { ARGENTINA_CARDS } from './argentina.js';
import { ERA_SCENARIO_CARDS } from './eraScenarios.js';
import { SCANDAL_CARDS } from './scandals.js';
import { LAW_CARDS } from './laws.js';
import { NEW_CARDS } from './new.js';
import { CONSPIRACION_CARDS } from './conspiraciones.js';
import { GEOPOLITICAL_CARDS } from './geopolitical.js';
import { GUERRA_CARDS } from './guerra.js';
import { MALVINAS_CARDS } from './malvinas.js';
import { WORLD_PANDEMIC_CARDS } from './worldPandemic.js';
import { WORLD_WAR_CARDS } from './worldWar.js';
import { WORLD_WAR_EXTRA_CARDS } from './worldWarExtra.js';
import { WORLD_DIPLOMACY_CARDS } from './worldDiplomacy.js';
import { WORLD_SECURITY_CARDS } from './worldSecurity.js';
import { WORLD_NEIGHBOR_CARDS } from './worldNeighbors.js';
import { PRESIDENTIAL_SECURITY_CARDS } from './presidentialSecurity.js';

import { PARTY_CARDS } from './parties.js';
import { PRESIDENT_STORY_CARDS } from './presidentStories.js';
import { PRESIDENT_EXPANSION_CARDS } from './presidentExpansion.js';
import { createStoryMatcher } from './storyRequirements.js';

import { partyForPresident } from '../parties.js';
import { DEBATE_CARDS } from '../debate.js';
import { CAREER_CARDS } from './career.js';
import { meetsWorldCondition } from '../world/index.js';
import { attackWeightMultiplier, meetsSecurityCondition } from '../security.js';

const DIFFICULTY_ORDER: Difficulty[] = ['easy', 'normal', 'hard', 'crisis'];

function difficultyAtLeast(current: Difficulty, min: Difficulty): boolean {
  return DIFFICULTY_ORDER.indexOf(current) >= DIFFICULTY_ORDER.indexOf(min);
}

export const ALL_CARDS: EventCard[] = [
  ...CAREER_CARDS,
  ...DEBATE_CARDS,
  ...PARTY_CARDS,
  ...PRESIDENT_STORY_CARDS,
  ...PRESIDENT_EXPANSION_CARDS,
  ...POLITICAL_CARDS,
  ...POLITICAL_CHAINED_CARDS,
  ...ECONOMIC_CARDS,
  ...ECONOMIC_CHAINED_CARDS,
  ...SOCIAL_CARDS,
  ...SOCIAL_CHAINED_CARDS,
  // International cards are exogenous: the world calls regardless of domestic health
  ...INTERNATIONAL_CARDS.map((c) => ({ ...c, isExogenous: true as const })),
  ...CRISIS_CARDS,
  ...CHARACTER_CARDS,
  ...LIFELINE_CARDS,
  ...ARGENTINA_CARDS,
  ...ERA_SCENARIO_CARDS,
  ...SCANDAL_CARDS,
  ...LAW_CARDS,
  ...NEW_CARDS,
  ...CONSPIRACION_CARDS,
  ...GEOPOLITICAL_CARDS,
  ...GUERRA_CARDS,
  ...MALVINAS_CARDS,
  ...WORLD_PANDEMIC_CARDS,
  ...WORLD_WAR_CARDS,
  ...WORLD_WAR_EXTRA_CARDS,
  ...WORLD_DIPLOMACY_CARDS,
  ...WORLD_SECURITY_CARDS,
  ...WORLD_NEIGHBOR_CARDS,
  ...PRESIDENTIAL_SECURITY_CARDS,
];

export const CARD_REGISTRY = new Map<string, EventCard>(ALL_CARDS.map((card) => [card.id, card]));

export function getCard(id: string): EventCard {
  const card = CARD_REGISTRY.get(id);
  if (!card) throw new Error(`Card not found: ${id}`);
  return card;
}

const CARD_OF_FLAG = new Map(
  ALL_CARDS.flatMap(({ id, memoryFlagAdded }) => (memoryFlagAdded ? [[memoryFlagAdded, id] as const] : [])),
);

/** The card that leads to this one, when it is a continuation. */
export function previousCardId({ requiredChoice, requiredFlags }: EventCard): string | undefined {
  return requiredChoice?.cardId ?? requiredFlags?.map((flag) => CARD_OF_FLAG.get(flag)).find(Boolean);
}

const HIGH_INFLATION = 50;
/** While a crisis is open, half of the turns are about it. */
const CRISIS_CARD_CHANCE = 0.5;
/** What the player already decided comes back before the rest of the deck. */
const CONSEQUENCE_WEIGHT = 8;

function getVariablesInRedZone(state: GameState): string[] {
  const vars: string[] = [];
  if (state.political.popularity < 25) vars.push('popularity');
  if (state.political.socialStability < 25) vars.push('socialStability');
  if (state.economic.marketConfidence < 25) vars.push('marketConfidence');
  if (state.economic.currencyStrength < 25) vars.push('currencyStrength');
  if (state.economic.foreignReserves < 25) vars.push('foreignReserves');
  return vars;
}

function isCharacterCardEligible(card: EventCard, state: GameState): boolean {
  if (!card.characterId) return true;
  const character = state.characters.find((c) => c.id === card.characterId);
  if (!character) return true;
  if (card.requiredFlags?.some((f) => !character.memoryFlags.includes(f))) return false;
  if (card.forbiddenFlags?.some((f) => character.memoryFlags.includes(f))) return false;
  return true;
}

// Scores a variable 1 (healthy), 0.5 (strained) or 0 (critical).
function scoreBelow(value: number, healthyBelow: number, strainedBelow: number): number {
  if (value < healthyBelow) return 1;
  return value < strainedBelow ? 0.5 : 0;
}

function scoreAbove(value: number, healthyAbove: number, strainedAbove: number): number {
  if (value > healthyAbove) return 1;
  return value > strainedAbove ? 0.5 : 0;
}

// 0 = collapse, 1 = fully healthy
function economicHealth({ economic }: GameState): number {
  const scores = [
    scoreBelow(economic.inflation, 20, 45),
    scoreBelow(economic.publicDeficit, 30, 55),
    scoreAbove(economic.marketConfidence, 55, 35),
    scoreAbove(economic.foreignReserves, 50, 25),
    scoreAbove(economic.currencyStrength, 50, 25),
  ];
  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}

function politicalHealth({ political }: GameState): number {
  return (scoreAbove(political.popularity, 55, 30) + scoreAbove(political.socialStability, 55, 30)) / 2;
}

/**
 * Returns a state-aware weight multiplier for a card category based on current game health.
 *
 * - Economic crisis cards surge when inflation/deficit/reserves are bad.
 * - Social crisis cards surge when popularity/stability are low.
 * - Political cards are always relevant but more common in bad times.
 * - International cards are slightly boosted in stability (diplomacy time).
 * - Exogenous, lifeline and crisis cards are never adjusted (return 1.0).
 */
function stateAwareMultiplier(econHealth: number, polHealth: number, card: EventCard): number {
  // Never adjust exogenous events, lifelines, or crisis-gated cards
  if (card.isExogenous || card.isLifeline || card.category === 'crisis') return 1.0;

  // Overall weighted health (economy counts 3, politics counts 2)
  const overallHealth = (econHealth * 3 + polHealth * 2) / 5;

  switch (card.category) {
    // Economic chaos cards: rare at 5% inflation, dominant at 90%
    case 'economic':
      return 0.25 + (1 - econHealth) * 1.75; // range [0.25, 2.0]

    // Social unrest cards: rare when popular, dominant when hated
    case 'social':
      return 0.25 + (1 - polHealth) * 1.75; // range [0.25, 2.0]

    // Political cards: always relevant, slightly more in crisis
    case 'political':
      return 0.5 + (1 - overallHealth) * 1.0; // range [0.5, 1.5]

    // International cards: slightly more diplomatic activity when stable
    case 'international':
      return 0.7 + overallHealth * 0.6; // range [0.7, 1.3]

    default:
      return 1.0;
  }
}

function isWithinTurnAndDifficulty(card: EventCard, state: GameState): boolean {
  if (card.minTurn !== undefined && state.turn < card.minTurn) return false;
  if (card.maxTurn !== undefined && state.turn > card.maxTurn) return false;
  return card.minDifficulty === undefined || difficultyAtLeast(state.difficulty, card.minDifficulty);
}

// A crisis card needs an active crisis, an earlier decision or a story flag that leads to it.
function isUntriggeredCrisisCard(card: EventCard): boolean {
  return card.category === 'crisis' && !card.requiredCrisis && !card.requiredChoice && !card.requiredFlags;
}

function meetsRequirements(
  card: EventCard,
  state: GameState,
  activeCrisisTypes: Set<CrisisType>,
  drawnIds: Set<string>,
): boolean {
  if (card.careerOffice) return false;
  if (card.requiredParty && card.requiredParty !== partyForPresident(state.presidentId)) return false;
  if (drawnIds.has(card.id) && !card.repeatable) return false;
  if (!meetsSecurityCondition(card, state)) return false;
  if (card.requiredCrisis !== undefined && !activeCrisisTypes.has(card.requiredCrisis)) return false;
  if (isUntriggeredCrisisCard(card)) return false;
  if (!isCharacterCardEligible(card, state)) return false;
  if (card.requiredWorld && !meetsWorldCondition(state.world, card.requiredWorld)) return false;
  return Boolean(card.characterId) || hasRequiredFlags(card, state);
}

// Non-character chained cards need every requiredFlag in some character's memoryFlags.
function hasRequiredFlags(card: EventCard, state: GameState): boolean {
  if (!card.requiredFlags || card.requiredFlags.length === 0) return true;
  const allFlags = state.characters.flatMap((c) => c.memoryFlags);
  return card.requiredFlags.every((f) => allFlags.includes(f));
}

function isOnCooldown(card: EventCard, turn: number, cooldowns: Record<string, number>): boolean {
  const lastFiredTurn = cooldowns[card.id];
  return lastFiredTurn !== undefined && turn - lastFiredTurn < CARD_COOLDOWN_TURNS;
}

/** Cards the deck can deal this turn. */
export function eligibleCards(state: GameState): EventCard[] {
  const activeCrisisTypes = new Set<CrisisType>(state.activeCrises.map((c) => c.type));
  const cooldowns = state.cardCooldowns ?? {};
  const matchesStory = createStoryMatcher(state);
  const drawnIds = new Set(state.drawnCardIds);
  return ALL_CARDS.filter(
    (card) =>
      isWithinTurnAndDifficulty(card, state) &&
      matchesStory(card) &&
      meetsRequirements(card, state, activeCrisisTypes, drawnIds) &&
      !isOnCooldown(card, state.turn, cooldowns),
  );
}

/**
 * Draw a card for the current turn using weighted random selection.
 * Priority: lifeline cards when 2+ variables in red zone (or forceLifeline), then weighted random.
 * Cooldown: cards cannot be redrawn within CARD_COOLDOWN_TURNS turns.
 * Weight decay: cards drawn within CARD_WEIGHT_DECAY_WINDOW turns have 30% of their normal weight.
 * State-aware: card category weights shift based on current economic and political health.
 */
export function drawCard(state: GameState, rng: () => number, forceLifeline = false): EventCard {
  const cooldowns = state.cardCooldowns ?? {};
  const eligible = eligibleCards(state);

  if (eligible.length === 0) {
    const matchesStory = createStoryMatcher(state);
    const fallback = ALL_CARDS.filter(
      (c) =>
        c.category !== 'crisis' &&
        !c.careerOffice &&
        !c.isAttack &&
        matchesStory(c) &&
        (!c.requiredParty || c.requiredParty === partyForPresident(state.presidentId)) &&
        (c.minTurn === undefined || state.turn >= c.minTurn),
    );
    const idx = Math.floor(rng() * fallback.length);
    return fallback[idx] ?? POLITICAL_CARDS[0]!;
  }

  // Priority: lifeline cards when 2+ variables in red zone, or when forced (guaranteed lifeline turn)
  const redZone = getVariablesInRedZone(state);
  if (redZone.length >= 2 || forceLifeline) {
    const eligibleLifelines = eligible.filter((c) => c.isLifeline);
    const troubles = state.economic.inflation > HIGH_INFLATION ? [...redZone, 'inflation'] : redZone;
    const targeted = eligibleLifelines.find((c) => c.lifelineFor?.some((v) => troubles.includes(v)));
    const lifeline = targeted ?? eligibleLifelines.find((c) => !c.lifelineFor?.includes('inflation'));
    if (lifeline) return lifeline;
  }

  const crisisCards = eligible.filter((card) => card.requiredCrisis);
  if (crisisCards.length && rng() < CRISIS_CARD_CHANCE)
    return crisisCards[Math.floor(rng() * crisisCards.length)]!;

  const econHealth = economicHealth(state);
  const polHealth = politicalHealth(state);
  // Apply weight decay + state-aware multiplier for all cards
  const effectiveWeight = (card: EventCard): number => {
    const lastFiredTurn = cooldowns[card.id];
    let w = card.weight;
    // Personal agendas and the people around the president compete with the shared deck.
    if (card.requiredPresident || card.characterId) w *= 4;
    if (previousCardId(card)) w *= CONSEQUENCE_WEIGHT;
    if (lastFiredTurn !== undefined && state.turn - lastFiredTurn < CARD_WEIGHT_DECAY_WINDOW) {
      w *= 0.3;
    }
    // State-aware: shift category weights based on current game health
    // (exogenous, lifeline, and crisis cards are never modified)
    w *= stateAwareMultiplier(econHealth, polHealth, card);
    if (card.isAttack) w *= attackWeightMultiplier(state);
    // Narrative arc boost: 3× weight for categories matching current scenario phase
    if (state.activeScenario) {
      const arcs = SCENARIO_ARCS[state.activeScenario];
      if (arcs) {
        const phase = arcs[state.scenarioArcPhase ?? 0];
        if (phase?.weightedCategories.includes(card.category)) {
          w *= 3;
        }
      }
    }
    return w;
  };

  const weights = eligible.map(effectiveWeight);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = rng() * totalWeight;

  for (const [index, card] of eligible.entries()) {
    roll -= weights[index]!;
    if (roll <= 0) return card;
  }

  return eligible[eligible.length - 1]!;
}
