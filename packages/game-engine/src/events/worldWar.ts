import type { EventCard } from '../types.js';

export const WORLD_WAR_CARDS: EventCard[] = [
  {
    id: 'guerra_tropas_001',
    category: 'international',
    titleKey: 'event.guerra_tropas_001.title',
    bodyKey: 'event.guerra_tropas_001.body',
    weight: 9,
    minTurn: 2,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_tropas_001_a',
        textKey: 'event.guerra_tropas_001.choice_a',
        effects: { popularityDelta: 1, deficitDelta: 4, world: { troopsDelta: 5 } },
      },
      {
        id: 'guerra_tropas_001_b',
        textKey: 'event.guerra_tropas_001.choice_b',
        effects: {
          popularityDelta: -6,
          deficitDelta: 9,
          marketConfidenceDelta: -2,
          world: { troopsDelta: 20 },
        },
      },
      {
        id: 'guerra_tropas_001_c',
        textKey: 'event.guerra_tropas_001.choice_c',
        effects: { popularityDelta: -3, stabilityDelta: 1, deficitDelta: -2 },
      },
      {
        id: 'guerra_tropas_001_d',
        textKey: 'event.guerra_tropas_001.choice_d',
        effects: {
          popularityDelta: -8,
          mediaCredibilityDelta: 6,
          marketConfidenceDelta: 3,
          world: { warAction: 'withdraw' },
        },
      },
    ],
  },
  {
    id: 'guerra_tropas_002',
    category: 'international',
    titleKey: 'event.guerra_tropas_002.title',
    bodyKey: 'event.guerra_tropas_002.body',
    weight: 9,
    minTurn: 5,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_tropas_002_a',
        textKey: 'event.guerra_tropas_002.choice_a',
        effects: { popularityDelta: 1, deficitDelta: 4, world: { troopsDelta: 5 } },
      },
      {
        id: 'guerra_tropas_002_b',
        textKey: 'event.guerra_tropas_002.choice_b',
        effects: {
          popularityDelta: -6,
          deficitDelta: 9,
          marketConfidenceDelta: -2,
          world: { troopsDelta: 20 },
        },
      },
      {
        id: 'guerra_tropas_002_c',
        textKey: 'event.guerra_tropas_002.choice_c',
        effects: { popularityDelta: -3, stabilityDelta: 1, deficitDelta: -2 },
      },
      {
        id: 'guerra_tropas_002_d',
        textKey: 'event.guerra_tropas_002.choice_d',
        effects: {
          popularityDelta: -8,
          mediaCredibilityDelta: 6,
          marketConfidenceDelta: 3,
          world: { warAction: 'withdraw' },
        },
      },
    ],
  },
  {
    id: 'guerra_tropas_003',
    category: 'international',
    titleKey: 'event.guerra_tropas_003.title',
    bodyKey: 'event.guerra_tropas_003.body',
    weight: 9,
    minTurn: 8,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_tropas_003_a',
        textKey: 'event.guerra_tropas_003.choice_a',
        effects: { popularityDelta: 1, deficitDelta: 4, world: { troopsDelta: 5 } },
      },
      {
        id: 'guerra_tropas_003_b',
        textKey: 'event.guerra_tropas_003.choice_b',
        effects: {
          popularityDelta: -6,
          deficitDelta: 9,
          marketConfidenceDelta: -2,
          world: { troopsDelta: 20 },
        },
      },
      {
        id: 'guerra_tropas_003_c',
        textKey: 'event.guerra_tropas_003.choice_c',
        effects: { popularityDelta: -3, stabilityDelta: 1, deficitDelta: -2 },
      },
      {
        id: 'guerra_tropas_003_d',
        textKey: 'event.guerra_tropas_003.choice_d',
        effects: {
          popularityDelta: -8,
          mediaCredibilityDelta: 6,
          marketConfidenceDelta: 3,
          world: { warAction: 'withdraw' },
        },
      },
    ],
  },
  {
    id: 'guerra_tropas_004',
    category: 'international',
    titleKey: 'event.guerra_tropas_004.title',
    bodyKey: 'event.guerra_tropas_004.body',
    weight: 9,
    minTurn: 11,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_tropas_004_a',
        textKey: 'event.guerra_tropas_004.choice_a',
        effects: { popularityDelta: 1, deficitDelta: 4, world: { troopsDelta: 5 } },
      },
      {
        id: 'guerra_tropas_004_b',
        textKey: 'event.guerra_tropas_004.choice_b',
        effects: {
          popularityDelta: -6,
          deficitDelta: 9,
          marketConfidenceDelta: -2,
          world: { troopsDelta: 20 },
        },
      },
      {
        id: 'guerra_tropas_004_c',
        textKey: 'event.guerra_tropas_004.choice_c',
        effects: { popularityDelta: -3, stabilityDelta: 1, deficitDelta: -2 },
      },
      {
        id: 'guerra_tropas_004_d',
        textKey: 'event.guerra_tropas_004.choice_d',
        effects: {
          popularityDelta: -8,
          mediaCredibilityDelta: 6,
          marketConfidenceDelta: 3,
          world: { warAction: 'withdraw' },
        },
      },
    ],
  },
  {
    id: 'guerra_reclutamiento',
    category: 'social',
    titleKey: 'event.guerra_reclutamiento.title',
    bodyKey: 'event.guerra_reclutamiento.body',
    weight: 5,
    minTurn: 3,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_reclutamiento_a',
        textKey: 'event.guerra_reclutamiento.choice_a',
        effects: { stabilityDelta: -10, popularityDelta: -8, world: { troopsDelta: 10 } },
      },
      {
        id: 'guerra_reclutamiento_b',
        textKey: 'event.guerra_reclutamiento.choice_b',
        effects: { popularityDelta: 1, deficitDelta: 3, world: { troopsDelta: 3 } },
      },
      {
        id: 'guerra_reclutamiento_c',
        textKey: 'event.guerra_reclutamiento.choice_c',
        effects: { popularityDelta: 3, stabilityDelta: 2, marketConfidenceDelta: -3 },
      },
    ],
  },
  {
    id: 'guerra_heridos',
    category: 'social',
    titleKey: 'event.guerra_heridos.title',
    bodyKey: 'event.guerra_heridos.body',
    weight: 5,
    minTurn: 5,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_heridos_a',
        textKey: 'event.guerra_heridos.choice_a',
        effects: { deficitDelta: 6, popularityDelta: 6, stabilityDelta: 3 },
      },
      {
        id: 'guerra_heridos_b',
        textKey: 'event.guerra_heridos.choice_b',
        effects: { stabilityDelta: -8, popularityDelta: -5, mediaCredibilityDelta: -3, deficitDelta: -2 },
      },
      {
        id: 'guerra_heridos_c',
        textKey: 'event.guerra_heridos.choice_c',
        effects: { popularityDelta: 2, stabilityDelta: -2, mediaCredibilityDelta: -4 },
      },
    ],
  },
];
