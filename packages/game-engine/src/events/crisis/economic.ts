import type { EventCard } from '../../types.js';

export const ECONOMIC_CRISIS_CARDS: EventCard[] = [
  {
    id: 'cri_debt_004',
    category: 'crisis',
    titleKey: 'event.cri_debt_004.title',
    bodyKey: 'event.cri_debt_004.body',
    weight: 9,
    requiredCrisis: 'debtCrisis',
    choices: [
      {
        id: 'cri_debt_004_a',
        textKey: 'event.cri_debt_004.choice_a',
        effects: { popularityDelta: 12, marketConfidenceDelta: -20, foreignReservesDelta: -5 },
      },
      {
        id: 'cri_debt_004_b',
        textKey: 'event.cri_debt_004.choice_b',
        effects: { marketConfidenceDelta: 12, foreignReservesDelta: -18, popularityDelta: -3 },
      },
      {
        id: 'cri_debt_004_c',
        textKey: 'event.cri_debt_004.choice_c',
        effects: { marketConfidenceDelta: 5, deficitDelta: 6, stabilityDelta: -5 },
      },
      {
        id: 'cri_debt_004_d',
        textKey: 'event.cri_debt_004.choice_d',
        effects: { inflationDelta: 12, marketConfidenceDelta: 8, deficitDelta: -6 },
      },
    ],
  },
  {
    id: 'cri_debt_005',
    category: 'crisis',
    titleKey: 'event.cri_debt_005.title',
    bodyKey: 'event.cri_debt_005.body',
    weight: 7,
    requiredCrisis: 'debtCrisis',
    choices: [
      {
        id: 'cri_debt_005_a',
        textKey: 'event.cri_debt_005.choice_a',
        effects: { marketConfidenceDelta: 15, foreignReservesDelta: -15, popularityDelta: -12 },
      },
      {
        id: 'cri_debt_005_b',
        textKey: 'event.cri_debt_005.choice_b',
        effects: { popularityDelta: 12, marketConfidenceDelta: -12, stabilityDelta: 4 },
      },
      {
        id: 'cri_debt_005_c',
        textKey: 'event.cri_debt_005.choice_c',
        effects: { stabilityDelta: 3, deficitDelta: 5, marketConfidenceDelta: -3 },
      },
      {
        id: 'cri_debt_005_d',
        textKey: 'event.cri_debt_005.choice_d',
        effects: { popularityDelta: 8, deficitDelta: 6, mediaCredibilityDelta: -5 },
      },
    ],
  },
  {
    id: 'cri_debt_006',
    category: 'crisis',
    titleKey: 'event.cri_debt_006.title',
    bodyKey: 'event.cri_debt_006.body',
    weight: 8,
    requiredCrisis: 'debtCrisis',
    choices: [
      {
        id: 'cri_debt_006_a',
        textKey: 'event.cri_debt_006.choice_a',
        effects: { deficitDelta: -12, marketConfidenceDelta: 10, popularityDelta: -4 },
      },
      {
        id: 'cri_debt_006_b',
        textKey: 'event.cri_debt_006.choice_b',
        effects: { deficitDelta: -15, marketConfidenceDelta: -10, stabilityDelta: -6 },
      },
      {
        id: 'cri_debt_006_c',
        textKey: 'event.cri_debt_006.choice_c',
        effects: { marketConfidenceDelta: 14, deficitDelta: -5, gdpGrowthDelta: -6 },
      },
      {
        id: 'cri_debt_006_d',
        textKey: 'event.cri_debt_006.choice_d',
        effects: { popularityDelta: 6, stabilityDelta: 5, marketConfidenceDelta: -8, deficitDelta: 5 },
      },
    ],
  },
  {
    id: 'cri_debt_007',
    category: 'crisis',
    titleKey: 'event.cri_debt_007.title',
    bodyKey: 'event.cri_debt_007.body',
    weight: 6,
    requiredCrisis: 'debtCrisis',
    choices: [
      {
        id: 'cri_debt_007_a',
        textKey: 'event.cri_debt_007.choice_a',
        effects: {
          deficitDelta: -14,
          marketConfidenceDelta: 12,
          mediaCredibilityDelta: -10,
          popularityDelta: -5,
        },
      },
      {
        id: 'cri_debt_007_b',
        textKey: 'event.cri_debt_007.choice_b',
        effects: {
          mediaCredibilityDelta: 10,
          popularityDelta: 8,
          marketConfidenceDelta: -10,
          deficitDelta: 5,
        },
      },
      {
        id: 'cri_debt_007_c',
        textKey: 'event.cri_debt_007.choice_c',
        effects: { deficitDelta: -6, marketConfidenceDelta: 5, stabilityDelta: -4, foreignReservesDelta: -4 },
      },
      {
        id: 'cri_debt_007_d',
        textKey: 'event.cri_debt_007.choice_d',
        effects: { deficitDelta: -8, marketConfidenceDelta: 4, stabilityDelta: -6, popularityDelta: -4 },
      },
    ],
  },
  {
    id: 'cri_debt_008',
    category: 'crisis',
    titleKey: 'event.cri_debt_008.title',
    bodyKey: 'event.cri_debt_008.body',
    weight: 9,
    requiredCrisis: 'debtCrisis',
    choices: [
      {
        id: 'cri_debt_008_a',
        textKey: 'event.cri_debt_008.choice_a',
        effects: {
          foreignReservesDelta: 15,
          currencyStrengthDelta: 5,
          marketConfidenceDelta: -12,
          popularityDelta: -8,
        },
      },
      {
        id: 'cri_debt_008_b',
        textKey: 'event.cri_debt_008.choice_b',
        effects: {
          marketConfidenceDelta: 18,
          currencyStrengthDelta: -18,
          inflationDelta: 12,
          foreignReservesDelta: -8,
        },
      },
      {
        id: 'cri_debt_008_c',
        textKey: 'event.cri_debt_008.choice_c',
        effects: { popularityDelta: -6, foreignReservesDelta: 8, inflationDelta: 4, deficitDelta: -5 },
      },
      {
        id: 'cri_debt_008_d',
        textKey: 'event.cri_debt_008.choice_d',
        effects: {
          currencyStrengthDelta: -8,
          popularityDelta: 6,
          stabilityDelta: 3,
          foreignReservesDelta: -6,
        },
      },
    ],
  },
  {
    id: 'cri_debt_009',
    category: 'crisis',
    titleKey: 'event.cri_debt_009.title',
    bodyKey: 'event.cri_debt_009.body',
    weight: 8,
    requiredCrisis: 'debtCrisis',
    choices: [
      {
        id: 'cri_debt_009_a',
        textKey: 'event.cri_debt_009.choice_a',
        effects: {
          foreignReservesDelta: 15,
          stabilityDelta: -12,
          popularityDelta: -14,
          marketConfidenceDelta: 4,
        },
      },
      {
        id: 'cri_debt_009_b',
        textKey: 'event.cri_debt_009.choice_b',
        effects: { popularityDelta: 8, inflationDelta: 12, deficitDelta: 10, stabilityDelta: 5 },
      },
      {
        id: 'cri_debt_009_c',
        textKey: 'event.cri_debt_009.choice_c',
        effects: {
          foreignReservesDelta: 6,
          mediaCredibilityDelta: -10,
          stabilityDelta: -4,
          popularityDelta: -2,
        },
      },
      {
        id: 'cri_debt_009_d',
        textKey: 'event.cri_debt_009.choice_d',
        effects: { foreignReservesDelta: 12, deficitDelta: 8, marketConfidenceDelta: 6, popularityDelta: -6 },
      },
    ],
  },
  {
    id: 'cri_debt_010',
    category: 'crisis',
    titleKey: 'event.cri_debt_010.title',
    bodyKey: 'event.cri_debt_010.body',
    weight: 7,
    requiredCrisis: 'debtCrisis',
    choices: [
      {
        id: 'cri_debt_010_a',
        textKey: 'event.cri_debt_010.choice_a',
        effects: { deficitDelta: -15, marketConfidenceDelta: 15, popularityDelta: -12, stabilityDelta: -4 },
      },
      {
        id: 'cri_debt_010_b',
        textKey: 'event.cri_debt_010.choice_b',
        effects: { popularityDelta: 10, marketConfidenceDelta: -12, mediaCredibilityDelta: -4 },
      },
      {
        id: 'cri_debt_010_c',
        textKey: 'event.cri_debt_010.choice_c',
        effects: { marketConfidenceDelta: 10, deficitDelta: 4, mediaCredibilityDelta: -6 },
      },
      {
        id: 'cri_debt_010_d',
        textKey: 'event.cri_debt_010.choice_d',
        effects: { marketConfidenceDelta: 14, foreignReservesDelta: -14, deficitDelta: -4 },
      },
    ],
  },
  {
    id: 'cri_debt_011',
    category: 'crisis',
    titleKey: 'event.cri_debt_011.title',
    bodyKey: 'event.cri_debt_011.body',
    weight: 6,
    requiredCrisis: 'debtCrisis',
    choices: [
      {
        id: 'cri_debt_011_a',
        textKey: 'event.cri_debt_011.choice_a',
        effects: { deficitDelta: 14, stabilityDelta: 10, marketConfidenceDelta: 6, popularityDelta: 3 },
      },
      {
        id: 'cri_debt_011_b',
        textKey: 'event.cri_debt_011.choice_b',
        effects: { deficitDelta: -10, stabilityDelta: -12, marketConfidenceDelta: -6, popularityDelta: -6 },
      },
      {
        id: 'cri_debt_011_c',
        textKey: 'event.cri_debt_011.choice_c',
        effects: { governmentSeatsDelta: 4, deficitDelta: 8, stabilityDelta: 5, marketConfidenceDelta: -4 },
      },
      {
        id: 'cri_debt_011_d',
        textKey: 'event.cri_debt_011.choice_d',
        effects: { marketConfidenceDelta: 8, deficitDelta: -4, stabilityDelta: -6, popularityDelta: -4 },
      },
    ],
  },
  {
    id: 'cri_hyper_004',
    category: 'crisis',
    titleKey: 'event.cri_hyper_004.title',
    bodyKey: 'event.cri_hyper_004.body',
    weight: 9,
    requiredCrisis: 'hyperinflationSpiral',
    choices: [
      {
        id: 'cri_hyper_004_a',
        textKey: 'event.cri_hyper_004.choice_a',
        effects: { inflationDelta: -8, popularityDelta: 6, marketConfidenceDelta: -10, gdpGrowthDelta: -3 },
      },
      {
        id: 'cri_hyper_004_b',
        textKey: 'event.cri_hyper_004.choice_b',
        effects: { inflationDelta: -10, deficitDelta: 6, popularityDelta: 4, marketConfidenceDelta: -4 },
      },
      {
        id: 'cri_hyper_004_c',
        textKey: 'event.cri_hyper_004.choice_c',
        effects: { inflationDelta: -18, popularityDelta: -12, gdpGrowthDelta: -8 },
      },
      {
        id: 'cri_hyper_004_d',
        textKey: 'event.cri_hyper_004.choice_d',
        effects: { inflationDelta: 10, marketConfidenceDelta: 10, popularityDelta: -10 },
      },
    ],
  },
  {
    id: 'cri_hyper_005',
    category: 'crisis',
    titleKey: 'event.cri_hyper_005.title',
    bodyKey: 'event.cri_hyper_005.body',
    weight: 7,
    requiredCrisis: 'hyperinflationSpiral',
    choices: [
      {
        id: 'cri_hyper_005_a',
        textKey: 'event.cri_hyper_005.choice_a',
        effects: {
          stabilityDelta: -10,
          currencyStrengthDelta: 8,
          marketConfidenceDelta: 6,
          popularityDelta: -6,
        },
      },
      {
        id: 'cri_hyper_005_b',
        textKey: 'event.cri_hyper_005.choice_b',
        effects: { popularityDelta: 6, inflationDelta: 8, currencyStrengthDelta: -10 },
      },
      {
        id: 'cri_hyper_005_c',
        textKey: 'event.cri_hyper_005.choice_c',
        effects: { deficitDelta: 6, stabilityDelta: 8, inflationDelta: 5, currencyStrengthDelta: -5 },
      },
      {
        id: 'cri_hyper_005_d',
        textKey: 'event.cri_hyper_005.choice_d',
        effects: { deficitDelta: 10, stabilityDelta: 6, currencyStrengthDelta: 6, popularityDelta: 3 },
      },
    ],
  },
  {
    id: 'cri_hyper_006',
    category: 'crisis',
    titleKey: 'event.cri_hyper_006.title',
    bodyKey: 'event.cri_hyper_006.body',
    weight: 9,
    requiredCrisis: 'hyperinflationSpiral',
    choices: [
      {
        id: 'cri_hyper_006_a',
        textKey: 'event.cri_hyper_006.choice_a',
        effects: { stabilityDelta: 12, popularityDelta: -14, mediaCredibilityDelta: -6 },
      },
      {
        id: 'cri_hyper_006_b',
        textKey: 'event.cri_hyper_006.choice_b',
        effects: { popularityDelta: 10, stabilityDelta: 6, deficitDelta: 8, inflationDelta: 4 },
      },
      {
        id: 'cri_hyper_006_c',
        textKey: 'event.cri_hyper_006.choice_c',
        effects: { popularityDelta: 6, stabilityDelta: -8, mediaCredibilityDelta: -8, deficitDelta: -4 },
      },
      {
        id: 'cri_hyper_006_d',
        textKey: 'event.cri_hyper_006.choice_d',
        effects: {
          inflationDelta: -5,
          stabilityDelta: 4,
          deficitDelta: 5,
          popularityDelta: -4,
          marketConfidenceDelta: -3,
        },
      },
    ],
  },
  {
    id: 'cri_hyper_007',
    category: 'crisis',
    titleKey: 'event.cri_hyper_007.title',
    bodyKey: 'event.cri_hyper_007.body',
    weight: 8,
    requiredCrisis: 'hyperinflationSpiral',
    choices: [
      {
        id: 'cri_hyper_007_a',
        textKey: 'event.cri_hyper_007.choice_a',
        effects: {
          inflationDelta: -22,
          currencyStrengthDelta: 12,
          foreignReservesDelta: -14,
          popularityDelta: -10,
          marketConfidenceDelta: 8,
        },
      },
      {
        id: 'cri_hyper_007_b',
        textKey: 'event.cri_hyper_007.choice_b',
        effects: { popularityDelta: 8, currencyStrengthDelta: -8, inflationDelta: 6 },
      },
      {
        id: 'cri_hyper_007_c',
        textKey: 'event.cri_hyper_007.choice_c',
        effects: { inflationDelta: -14, currencyStrengthDelta: 10, deficitDelta: -6, popularityDelta: -8 },
      },
      {
        id: 'cri_hyper_007_d',
        textKey: 'event.cri_hyper_007.choice_d',
        effects: {
          stabilityDelta: -6,
          popularityDelta: 6,
          marketConfidenceDelta: -6,
          mediaCredibilityDelta: 4,
        },
      },
    ],
  },
  {
    id: 'cri_hyper_008',
    category: 'crisis',
    titleKey: 'event.cri_hyper_008.title',
    bodyKey: 'event.cri_hyper_008.body',
    weight: 7,
    requiredCrisis: 'hyperinflationSpiral',
    choices: [
      {
        id: 'cri_hyper_008_a',
        textKey: 'event.cri_hyper_008.choice_a',
        effects: {
          inflationDelta: -12,
          currencyStrengthDelta: 10,
          popularityDelta: -8,
          marketConfidenceDelta: 6,
        },
      },
      {
        id: 'cri_hyper_008_b',
        textKey: 'event.cri_hyper_008.choice_b',
        effects: { popularityDelta: 6, mediaCredibilityDelta: 4, inflationDelta: 3, deficitDelta: 6 },
      },
      {
        id: 'cri_hyper_008_c',
        textKey: 'event.cri_hyper_008.choice_c',
        effects: { deficitDelta: 8, inflationDelta: -6, popularityDelta: 5, currencyStrengthDelta: -4 },
      },
      {
        id: 'cri_hyper_008_d',
        textKey: 'event.cri_hyper_008.choice_d',
        effects: { deficitDelta: -4, popularityDelta: 5, marketConfidenceDelta: -8, inflationDelta: 8 },
      },
    ],
  },
  {
    id: 'cri_hyper_009',
    category: 'crisis',
    titleKey: 'event.cri_hyper_009.title',
    bodyKey: 'event.cri_hyper_009.body',
    weight: 8,
    requiredCrisis: 'hyperinflationSpiral',
    choices: [
      {
        id: 'cri_hyper_009_a',
        textKey: 'event.cri_hyper_009.choice_a',
        effects: { inflationDelta: -14, popularityDelta: 8, gdpGrowthDelta: -6, marketConfidenceDelta: -8 },
      },
      {
        id: 'cri_hyper_009_b',
        textKey: 'event.cri_hyper_009.choice_b',
        effects: { inflationDelta: -7, deficitDelta: 5, popularityDelta: 3, marketConfidenceDelta: 3 },
      },
      {
        id: 'cri_hyper_009_c',
        textKey: 'event.cri_hyper_009.choice_c',
        effects: {
          inflationDelta: -10,
          foreignReservesDelta: -10,
          popularityDelta: 5,
          currencyStrengthDelta: -5,
        },
      },
      {
        id: 'cri_hyper_009_d',
        textKey: 'event.cri_hyper_009.choice_d',
        effects: { inflationDelta: 8, marketConfidenceDelta: 12, gdpGrowthDelta: 4, popularityDelta: -10 },
      },
    ],
  },
  {
    id: 'cri_hyper_010',
    category: 'crisis',
    titleKey: 'event.cri_hyper_010.title',
    bodyKey: 'event.cri_hyper_010.body',
    weight: 6,
    requiredCrisis: 'hyperinflationSpiral',
    choices: [
      {
        id: 'cri_hyper_010_a',
        textKey: 'event.cri_hyper_010.choice_a',
        effects: { popularityDelta: 10, stabilityDelta: 4, deficitDelta: 6, currencyStrengthDelta: -6 },
      },
      {
        id: 'cri_hyper_010_b',
        textKey: 'event.cri_hyper_010.choice_b',
        effects: { deficitDelta: -8, popularityDelta: -10, stabilityDelta: -5, marketConfidenceDelta: 4 },
      },
      {
        id: 'cri_hyper_010_c',
        textKey: 'event.cri_hyper_010.choice_c',
        effects: { marketConfidenceDelta: 6, inflationDelta: -4, popularityDelta: -4 },
      },
      {
        id: 'cri_hyper_010_d',
        textKey: 'event.cri_hyper_010.choice_d',
        effects: {
          deficitDelta: -12,
          inflationDelta: -4,
          popularityDelta: -8,
          mediaCredibilityDelta: -6,
          marketConfidenceDelta: -6,
        },
      },
    ],
  },
  {
    id: 'cri_hyper_011',
    category: 'crisis',
    titleKey: 'event.cri_hyper_011.title',
    bodyKey: 'event.cri_hyper_011.body',
    weight: 8,
    requiredCrisis: 'hyperinflationSpiral',
    choices: [
      {
        id: 'cri_hyper_011_a',
        textKey: 'event.cri_hyper_011.choice_a',
        effects: { popularityDelta: 14, stabilityDelta: 6, inflationDelta: 14, deficitDelta: 6 },
      },
      {
        id: 'cri_hyper_011_b',
        textKey: 'event.cri_hyper_011.choice_b',
        effects: { inflationDelta: -10, popularityDelta: -12, stabilityDelta: -8 },
      },
      {
        id: 'cri_hyper_011_c',
        textKey: 'event.cri_hyper_011.choice_c',
        effects: {
          popularityDelta: 6,
          stabilityDelta: 4,
          deficitDelta: 6,
          inflationDelta: 3,
          marketConfidenceDelta: -3,
        },
      },
      {
        id: 'cri_hyper_011_d',
        textKey: 'event.cri_hyper_011.choice_d',
        effects: { inflationDelta: -8, stabilityDelta: 6, popularityDelta: -3, marketConfidenceDelta: -6 },
      },
    ],
  },
];
