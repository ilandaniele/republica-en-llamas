import type { EventCard } from '../types.js';

export const WORLD_PANDEMIC_CARDS: EventCard[] = [
  {
    id: 'pandemia_brote',
    category: 'social',
    titleKey: 'event.pandemia_brote.title',
    bodyKey: 'event.pandemia_brote.body',
    weight: 3,
    minTurn: 12,
    requiredWorld: 'noPandemic',
    isExogenous: true,
    choices: [
      {
        id: 'pandemia_brote_a',
        textKey: 'event.pandemia_brote.choice_a',
        effects: {
          popularityDelta: 6,
          stabilityDelta: -3,
          gdpGrowthDelta: -2,
          deficitDelta: 4,
          world: { startPandemic: true, pandemicPolicy: 'lockdown' },
        },
      },
      {
        id: 'pandemia_brote_b',
        textKey: 'event.pandemia_brote.choice_b',
        effects: {
          popularityDelta: 2,
          gdpGrowthDelta: -0.5,
          deficitDelta: 4,
          marketConfidenceDelta: 2,
          world: { startPandemic: true, pandemicPolicy: 'targeted' },
        },
      },
      {
        id: 'pandemia_brote_c',
        textKey: 'event.pandemia_brote.choice_c',
        effects: {
          popularityDelta: -5,
          mediaCredibilityDelta: -6,
          gdpGrowthDelta: 1,
          marketConfidenceDelta: 3,
          world: { startPandemic: true, pandemicPolicy: 'open' },
        },
      },
      {
        id: 'pandemia_brote_d',
        textKey: 'event.pandemia_brote.choice_d',
        effects: {
          mediaCredibilityDelta: -10,
          stabilityDelta: -4,
          marketConfidenceDelta: -4,
          world: { startPandemic: true, pandemicPolicy: 'chaos' },
        },
      },
    ],
  },
  {
    id: 'pandemia_politica_001',
    category: 'social',
    titleKey: 'event.pandemia_politica_001.title',
    bodyKey: 'event.pandemia_politica_001.body',
    weight: 8,
    minTurn: 3,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'pandemia_politica_001_a',
        textKey: 'event.pandemia_politica_001.choice_a',
        effects: {
          stabilityDelta: -5,
          popularityDelta: -2,
          deficitDelta: 5,
          gdpGrowthDelta: -1.5,
          world: { pandemicPolicy: 'lockdown' },
        },
      },
      {
        id: 'pandemia_politica_001_b',
        textKey: 'event.pandemia_politica_001.choice_b',
        effects: {
          popularityDelta: 1,
          deficitDelta: 3,
          gdpGrowthDelta: -0.5,
          marketConfidenceDelta: 2,
          world: { pandemicPolicy: 'targeted' },
        },
      },
      {
        id: 'pandemia_politica_001_c',
        textKey: 'event.pandemia_politica_001.choice_c',
        effects: {
          popularityDelta: -6,
          gdpGrowthDelta: 1.5,
          marketConfidenceDelta: 2,
          world: { pandemicPolicy: 'open' },
        },
      },
      {
        id: 'pandemia_politica_001_d',
        textKey: 'event.pandemia_politica_001.choice_d',
        effects: {
          mediaCredibilityDelta: -8,
          stabilityDelta: -3,
          marketConfidenceDelta: -3,
          world: { pandemicPolicy: 'chaos' },
        },
      },
    ],
  },
  {
    id: 'pandemia_politica_002',
    category: 'social',
    titleKey: 'event.pandemia_politica_002.title',
    bodyKey: 'event.pandemia_politica_002.body',
    weight: 8,
    minTurn: 7,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'pandemia_politica_002_a',
        textKey: 'event.pandemia_politica_002.choice_a',
        effects: {
          stabilityDelta: -5,
          popularityDelta: -2,
          deficitDelta: 5,
          gdpGrowthDelta: -1.5,
          world: { pandemicPolicy: 'lockdown' },
        },
      },
      {
        id: 'pandemia_politica_002_b',
        textKey: 'event.pandemia_politica_002.choice_b',
        effects: {
          popularityDelta: 1,
          deficitDelta: 3,
          gdpGrowthDelta: -0.5,
          marketConfidenceDelta: 2,
          world: { pandemicPolicy: 'targeted' },
        },
      },
      {
        id: 'pandemia_politica_002_c',
        textKey: 'event.pandemia_politica_002.choice_c',
        effects: {
          popularityDelta: -6,
          gdpGrowthDelta: 1.5,
          marketConfidenceDelta: 2,
          world: { pandemicPolicy: 'open' },
        },
      },
      {
        id: 'pandemia_politica_002_d',
        textKey: 'event.pandemia_politica_002.choice_d',
        effects: {
          mediaCredibilityDelta: -8,
          stabilityDelta: -3,
          marketConfidenceDelta: -3,
          world: { pandemicPolicy: 'chaos' },
        },
      },
    ],
  },
  {
    id: 'pandemia_politica_003',
    category: 'social',
    titleKey: 'event.pandemia_politica_003.title',
    bodyKey: 'event.pandemia_politica_003.body',
    weight: 8,
    minTurn: 11,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'pandemia_politica_003_a',
        textKey: 'event.pandemia_politica_003.choice_a',
        effects: {
          stabilityDelta: -5,
          popularityDelta: -2,
          deficitDelta: 5,
          gdpGrowthDelta: -1.5,
          world: { pandemicPolicy: 'lockdown' },
        },
      },
      {
        id: 'pandemia_politica_003_b',
        textKey: 'event.pandemia_politica_003.choice_b',
        effects: {
          popularityDelta: 1,
          deficitDelta: 3,
          gdpGrowthDelta: -0.5,
          marketConfidenceDelta: 2,
          world: { pandemicPolicy: 'targeted' },
        },
      },
      {
        id: 'pandemia_politica_003_c',
        textKey: 'event.pandemia_politica_003.choice_c',
        effects: {
          popularityDelta: -6,
          gdpGrowthDelta: 1.5,
          marketConfidenceDelta: 2,
          world: { pandemicPolicy: 'open' },
        },
      },
      {
        id: 'pandemia_politica_003_d',
        textKey: 'event.pandemia_politica_003.choice_d',
        effects: {
          mediaCredibilityDelta: -8,
          stabilityDelta: -3,
          marketConfidenceDelta: -3,
          world: { pandemicPolicy: 'chaos' },
        },
      },
    ],
  },
  {
    id: 'pandemia_politica_004',
    category: 'social',
    titleKey: 'event.pandemia_politica_004.title',
    bodyKey: 'event.pandemia_politica_004.body',
    weight: 8,
    minTurn: 15,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'pandemia_politica_004_a',
        textKey: 'event.pandemia_politica_004.choice_a',
        effects: {
          stabilityDelta: -5,
          popularityDelta: -2,
          deficitDelta: 5,
          gdpGrowthDelta: -1.5,
          world: { pandemicPolicy: 'lockdown' },
        },
      },
      {
        id: 'pandemia_politica_004_b',
        textKey: 'event.pandemia_politica_004.choice_b',
        effects: {
          popularityDelta: 1,
          deficitDelta: 3,
          gdpGrowthDelta: -0.5,
          marketConfidenceDelta: 2,
          world: { pandemicPolicy: 'targeted' },
        },
      },
      {
        id: 'pandemia_politica_004_c',
        textKey: 'event.pandemia_politica_004.choice_c',
        effects: {
          popularityDelta: -6,
          gdpGrowthDelta: 1.5,
          marketConfidenceDelta: 2,
          world: { pandemicPolicy: 'open' },
        },
      },
      {
        id: 'pandemia_politica_004_d',
        textKey: 'event.pandemia_politica_004.choice_d',
        effects: {
          mediaCredibilityDelta: -8,
          stabilityDelta: -3,
          marketConfidenceDelta: -3,
          world: { pandemicPolicy: 'chaos' },
        },
      },
    ],
  },
  {
    id: 'pandemia_vacunas',
    category: 'international',
    titleKey: 'event.pandemia_vacunas.title',
    bodyKey: 'event.pandemia_vacunas.body',
    weight: 9,
    minTurn: 4,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'pandemia_vacunas_a',
        textKey: 'event.pandemia_vacunas.choice_a',
        effects: {
          popularityDelta: 4,
          foreignReservesDelta: -6,
          marketConfidenceDelta: 3,
          world: { vaccineDeal: 'usa', relationDeltas: { usa: 10, russia: -5 } },
        },
      },
      {
        id: 'pandemia_vacunas_b',
        textKey: 'event.pandemia_vacunas.choice_b',
        effects: {
          popularityDelta: 4,
          mediaCredibilityDelta: -3,
          world: { vaccineDeal: 'russia', relationDeltas: { russia: 10, usa: -10 } },
        },
      },
      {
        id: 'pandemia_vacunas_c',
        textKey: 'event.pandemia_vacunas.choice_c',
        effects: {
          popularityDelta: 4,
          foreignReservesDelta: -3,
          world: { vaccineDeal: 'china', relationDeltas: { china: 10, usa: -5 } },
        },
      },
      {
        id: 'pandemia_vacunas_d',
        textKey: 'event.pandemia_vacunas.choice_d',
        effects: { popularityDelta: -6, stabilityDelta: -3, deficitDelta: -2 },
      },
    ],
  },
  {
    id: 'pandemia_vacunatorio_vip',
    category: 'political',
    titleKey: 'event.pandemia_vacunatorio_vip.title',
    bodyKey: 'event.pandemia_vacunatorio_vip.body',
    weight: 5,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'pandemia_vacunatorio_vip_a',
        textKey: 'event.pandemia_vacunatorio_vip.choice_a',
        effects: { popularityDelta: 4, mediaCredibilityDelta: 6, stabilityDelta: -3 },
      },
      {
        id: 'pandemia_vacunatorio_vip_b',
        textKey: 'event.pandemia_vacunatorio_vip.choice_b',
        effects: { popularityDelta: -8, mediaCredibilityDelta: -8, stabilityDelta: -4 },
      },
      {
        id: 'pandemia_vacunatorio_vip_c',
        textKey: 'event.pandemia_vacunatorio_vip.choice_c',
        effects: { popularityDelta: -4, mediaCredibilityDelta: -12, stabilityDelta: 3 },
      },
    ],
  },
  {
    id: 'pandemia_hospitales',
    category: 'social',
    titleKey: 'event.pandemia_hospitales.title',
    bodyKey: 'event.pandemia_hospitales.body',
    weight: 6,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'pandemia_hospitales_a',
        textKey: 'event.pandemia_hospitales.choice_a',
        effects: { popularityDelta: 4, stabilityDelta: 5, deficitDelta: 6 },
      },
      {
        id: 'pandemia_hospitales_b',
        textKey: 'event.pandemia_hospitales.choice_b',
        effects: { popularityDelta: 2, stabilityDelta: 3, mediaCredibilityDelta: -4, deficitDelta: 2 },
      },
      {
        id: 'pandemia_hospitales_c',
        textKey: 'event.pandemia_hospitales.choice_c',
        effects: { popularityDelta: -10, stabilityDelta: -6, mediaCredibilityDelta: -4, deficitDelta: -3 },
      },
    ],
  },
  {
    id: 'pandemia_marcha_anticuarentena',
    category: 'social',
    titleKey: 'event.pandemia_marcha_anticuarentena.title',
    bodyKey: 'event.pandemia_marcha_anticuarentena.body',
    weight: 6,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'pandemia_marcha_anticuarentena_a',
        textKey: 'event.pandemia_marcha_anticuarentena.choice_a',
        effects: {
          stabilityDelta: -8,
          popularityDelta: -6,
          mediaCredibilityDelta: -5,
          world: { injuredDelta: 300 },
        },
      },
      {
        id: 'pandemia_marcha_anticuarentena_b',
        textKey: 'event.pandemia_marcha_anticuarentena.choice_b',
        effects: { popularityDelta: 4, stabilityDelta: -3, mediaCredibilityDelta: 2 },
      },
      {
        id: 'pandemia_marcha_anticuarentena_c',
        textKey: 'event.pandemia_marcha_anticuarentena.choice_c',
        effects: {
          popularityDelta: 5,
          stabilityDelta: 2,
          gdpGrowthDelta: 1,
          world: { pandemicPolicy: 'targeted' },
        },
      },
    ],
  },
];
