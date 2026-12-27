import type { CardCategory, ChoiceEffect, EventCard, ScenarioId } from '../types.js';

interface EraCard {
  category: CardCategory;
  minTurn: number;
  maxTurn?: number;
  weight: number;
  effects: readonly ChoiceEffect[];
}

const LETTERS = ['a', 'b', 'c'] as const;

/** Cards only one era deals, numbered from 001. */
const cardsOf = (scenario: ScenarioId, name: string, cards: readonly EraCard[]): EventCard[] =>
  cards.map(({ effects, ...card }, index) => {
    const id = `hist_${name}_00${index + 1}`;
    return {
      id,
      titleKey: `event.${id}.title`,
      bodyKey: `event.${id}.body`,
      requiredFlags: [`scenario_${scenario}`],
      ...card,
      choices: effects.map((effect, choice) => ({
        id: `${id}_${LETTERS[choice]}`,
        textKey: `event.${id}.choice_${LETTERS[choice]}`,
        effects: effect,
      })),
    };
  });

/** The eras added after the first fourteen, from 1930 to 2015. */
export const ERA_SCENARIO_CARDS: EventCard[] = [
  ...cardsOf('yrigoyen_1930', 'infame', [
    {
      category: 'social',
      minTurn: 1,
      maxTurn: 5,
      weight: 10,
      effects: [
        { deficitDelta: 10, stabilityDelta: 8, popularityDelta: 6 },
        { stabilityDelta: -10, deficitDelta: -3, marketConfidenceDelta: 4 },
        { popularityDelta: 3, deficitDelta: 4, inflationDelta: 2 },
      ],
    },
    {
      category: 'economic',
      minTurn: 2,
      weight: 9,
      effects: [
        { foreignReservesDelta: 8, popularityDelta: -8, marketConfidenceDelta: 6 },
        { popularityDelta: 8, foreignReservesDelta: -10, marketConfidenceDelta: -6 },
        { deficitDelta: 6, stabilityDelta: 4, marketConfidenceDelta: -3 },
      ],
    },
    {
      category: 'political',
      minTurn: 4,
      weight: 9,
      effects: [
        { stabilityDelta: -8, popularityDelta: 8, mediaCredibilityDelta: 4 },
        { stabilityDelta: 8, popularityDelta: -8, governmentSeatsDelta: -10 },
        { mediaCredibilityDelta: -8, stabilityDelta: 5, popularityDelta: 2 },
      ],
    },
  ]),
  ...cardsOf('peron_1946', 'justicia', [
    {
      category: 'social',
      minTurn: 1,
      maxTurn: 5,
      weight: 10,
      effects: [
        { popularityDelta: 12, deficitDelta: 5, inflationDelta: 4 },
        { popularityDelta: 5, marketConfidenceDelta: 6, inflationDelta: 1 },
        { popularityDelta: -8, marketConfidenceDelta: 12, deficitDelta: -4 },
      ],
    },
    {
      category: 'economic',
      minTurn: 2,
      weight: 9,
      effects: [
        { foreignReservesDelta: -20, popularityDelta: 14, stabilityDelta: 5 },
        { foreignReservesDelta: 5, marketConfidenceDelta: 8, popularityDelta: -6 },
        { foreignReservesDelta: -8, popularityDelta: 5, marketConfidenceDelta: 3 },
      ],
    },
    {
      category: 'economic',
      minTurn: 6,
      weight: 8,
      effects: [
        { popularityDelta: -6, inflationDelta: -8, foreignReservesDelta: 6 },
        { popularityDelta: 6, inflationDelta: 6, deficitDelta: 6 },
        { foreignReservesDelta: -10, popularityDelta: 3, stabilityDelta: 4 },
      ],
    },
  ]),
  ...cardsOf('frondizi_1958', 'desarrollo', [
    {
      category: 'economic',
      minTurn: 1,
      maxTurn: 5,
      weight: 10,
      effects: [
        { foreignReservesDelta: 12, popularityDelta: -10, marketConfidenceDelta: 10 },
        { popularityDelta: 8, deficitDelta: 8, foreignReservesDelta: -4 },
        { foreignReservesDelta: 4, popularityDelta: -2, marketConfidenceDelta: 3 },
      ],
    },
    {
      category: 'social',
      minTurn: 2,
      weight: 9,
      effects: [
        { popularityDelta: -8, stabilityDelta: -6, marketConfidenceDelta: 6, mediaCredibilityDelta: 5 },
        { popularityDelta: 6, stabilityDelta: 4, mediaCredibilityDelta: -6 },
        { stabilityDelta: 6, mediaCredibilityDelta: -2, popularityDelta: -3 },
      ],
    },
    {
      category: 'political',
      minTurn: 4,
      weight: 9,
      effects: [
        { popularityDelta: 10, stabilityDelta: -15, mediaCredibilityDelta: 4 },
        { stabilityDelta: 10, popularityDelta: -10 },
        { stabilityDelta: 2, popularityDelta: -2, mediaCredibilityDelta: -3 },
      ],
    },
  ]),
  ...cardsOf('peron_1973', 'regreso', [
    {
      category: 'social',
      minTurn: 1,
      maxTurn: 5,
      weight: 10,
      effects: [
        { popularityDelta: 10, stabilityDelta: -5, deficitDelta: 4 },
        { stabilityDelta: 8, popularityDelta: -4 },
        { mediaCredibilityDelta: 6, popularityDelta: 2, stabilityDelta: 2 },
      ],
    },
    {
      category: 'economic',
      minTurn: 2,
      weight: 9,
      effects: [
        { inflationDelta: -12, marketConfidenceDelta: -10, popularityDelta: 5 },
        { inflationDelta: 8, marketConfidenceDelta: 8, popularityDelta: -6 },
        { inflationDelta: -4, deficitDelta: 8, popularityDelta: 3 },
      ],
    },
    {
      category: 'social',
      minTurn: 4,
      weight: 9,
      effects: [
        { popularityDelta: 8, marketConfidenceDelta: -8, inflationDelta: 4 },
        { popularityDelta: -8, stabilityDelta: -4, marketConfidenceDelta: 8 },
        { stabilityDelta: 8, deficitDelta: 5, popularityDelta: 1 },
      ],
    },
  ]),
  ...cardsOf('duhalde_2002', 'duhalde', [
    {
      category: 'economic',
      minTurn: 1,
      maxTurn: 5,
      weight: 10,
      effects: [
        { deficitDelta: 15, popularityDelta: 6, marketConfidenceDelta: -5 },
        { popularityDelta: -15, marketConfidenceDelta: 10, deficitDelta: -3 },
        { stabilityDelta: 4, popularityDelta: -4, deficitDelta: 5 },
      ],
    },
    {
      category: 'social',
      minTurn: 2,
      weight: 9,
      effects: [
        { deficitDelta: 8, stabilityDelta: 14, popularityDelta: 6 },
        { deficitDelta: 3, stabilityDelta: 5, mediaCredibilityDelta: 4 },
        { deficitDelta: -4, stabilityDelta: -8, marketConfidenceDelta: 5 },
      ],
    },
    {
      category: 'political',
      minTurn: 5,
      weight: 8,
      effects: [
        { stabilityDelta: 10, mediaCredibilityDelta: 8, governmentSeatsDelta: -10 },
        { governmentSeatsDelta: 5, stabilityDelta: -8, popularityDelta: -5 },
        { popularityDelta: 4, stabilityDelta: 2, mediaCredibilityDelta: -4 },
      ],
    },
  ]),
  ...cardsOf('cambiemos_2015', 'salida', [
    {
      category: 'economic',
      minTurn: 1,
      maxTurn: 5,
      weight: 10,
      effects: [
        { marketConfidenceDelta: 15, inflationDelta: 8, popularityDelta: -6 },
        { marketConfidenceDelta: 5, inflationDelta: 3, popularityDelta: 2 },
        { marketConfidenceDelta: -10, foreignReservesDelta: -6, popularityDelta: 5 },
      ],
    },
    {
      category: 'social',
      minTurn: 2,
      weight: 9,
      effects: [
        { deficitDelta: -12, popularityDelta: -14, inflationDelta: 5 },
        { deficitDelta: -5, popularityDelta: -5, stabilityDelta: 2 },
        { deficitDelta: 6, popularityDelta: 6, marketConfidenceDelta: -6 },
      ],
    },
    {
      category: 'international',
      minTurn: 3,
      weight: 8,
      effects: [
        { foreignReservesDelta: -10, marketConfidenceDelta: 18, deficitDelta: 4 },
        { popularityDelta: 6, marketConfidenceDelta: -10, mediaCredibilityDelta: 3 },
        { marketConfidenceDelta: 6, foreignReservesDelta: -3, mediaCredibilityDelta: -3 },
      ],
    },
  ]),
];
