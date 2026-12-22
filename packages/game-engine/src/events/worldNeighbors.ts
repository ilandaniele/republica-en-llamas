import type { EventCard } from '../types.js';

export const WORLD_NEIGHBOR_CARDS: EventCard[] = [
  {
    id: 'vecinos_cumbre_mercosur',
    category: 'international',
    titleKey: 'event.vecinos_cumbre_mercosur.title',
    bodyKey: 'event.vecinos_cumbre_mercosur.body',
    weight: 5,
    minTurn: 3,
    choices: [
      {
        id: 'vecinos_cumbre_mercosur_a',
        textKey: 'event.vecinos_cumbre_mercosur.choice_a',
        effects: {
          deficitDelta: 2,
          foreignReservesDelta: -2,
          popularityDelta: 1,
          world: { relationDeltas: { brazil: 8, uruguay: 8, paraguay: 6, chile: 4 } },
        },
      },
      {
        id: 'vecinos_cumbre_mercosur_b',
        textKey: 'event.vecinos_cumbre_mercosur.choice_b',
        effects: {
          mediaCredibilityDelta: 2,
          marketConfidenceDelta: 2,
          world: { relationDeltas: { brazil: 3, uruguay: -4 } },
        },
      },
      {
        id: 'vecinos_cumbre_mercosur_c',
        textKey: 'event.vecinos_cumbre_mercosur.choice_c',
        effects: {
          deficitDelta: -1,
          mediaCredibilityDelta: -2,
          world: { relationDeltas: { brazil: -5, uruguay: -5, paraguay: -5 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_hielos_continentales',
    category: 'international',
    titleKey: 'event.vecinos_hielos_continentales.title',
    bodyKey: 'event.vecinos_hielos_continentales.body',
    weight: 4,
    minTurn: 5,
    choices: [
      {
        id: 'vecinos_hielos_continentales_a',
        textKey: 'event.vecinos_hielos_continentales.choice_a',
        effects: {
          popularityDelta: -4,
          stabilityDelta: -1,
          mediaCredibilityDelta: 2,
          world: { relationDeltas: { chile: 12 } },
        },
      },
      {
        id: 'vecinos_hielos_continentales_b',
        textKey: 'event.vecinos_hielos_continentales.choice_b',
        effects: { popularityDelta: 5, marketConfidenceDelta: -2, world: { relationDeltas: { chile: -12 } } },
      },
      {
        id: 'vecinos_hielos_continentales_c',
        textKey: 'event.vecinos_hielos_continentales.choice_c',
        effects: { popularityDelta: 3, deficitDelta: 2, world: { relationDeltas: { chile: -6 } } },
      },
    ],
  },
  {
    id: 'vecinos_papeleras_puente',
    category: 'international',
    titleKey: 'event.vecinos_papeleras_puente.title',
    bodyKey: 'event.vecinos_papeleras_puente.body',
    weight: 5,
    minTurn: 4,
    choices: [
      {
        id: 'vecinos_papeleras_puente_a',
        textKey: 'event.vecinos_papeleras_puente.choice_a',
        effects: {
          popularityDelta: 5,
          stabilityDelta: -2,
          foreignReservesDelta: -2,
          world: { relationDeltas: { uruguay: -12 } },
        },
      },
      {
        id: 'vecinos_papeleras_puente_b',
        textKey: 'event.vecinos_papeleras_puente.choice_b',
        effects: {
          popularityDelta: -3,
          stabilityDelta: -4,
          gdpGrowthDelta: 1,
          world: { relationDeltas: { uruguay: 8 } },
        },
      },
      {
        id: 'vecinos_papeleras_puente_c',
        textKey: 'event.vecinos_papeleras_puente.choice_c',
        effects: {
          popularityDelta: 1,
          deficitDelta: 2,
          mediaCredibilityDelta: 2,
          world: { relationDeltas: { uruguay: 5 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_triple_frontera',
    category: 'international',
    titleKey: 'event.vecinos_triple_frontera.title',
    bodyKey: 'event.vecinos_triple_frontera.body',
    weight: 4,
    minTurn: 6,
    requiredWorld: 'highCrime',
    choices: [
      {
        id: 'vecinos_triple_frontera_a',
        textKey: 'event.vecinos_triple_frontera.choice_a',
        effects: {
          deficitDelta: 3,
          popularityDelta: 2,
          world: { crimeDelta: -8, relationDeltas: { paraguay: -6 } },
        },
      },
      {
        id: 'vecinos_triple_frontera_b',
        textKey: 'event.vecinos_triple_frontera.choice_b',
        effects: {
          deficitDelta: -3,
          mediaCredibilityDelta: -3,
          world: { crimeDelta: 5, relationDeltas: { paraguay: 6 } },
        },
      },
      {
        id: 'vecinos_triple_frontera_c',
        textKey: 'event.vecinos_triple_frontera.choice_c',
        effects: {
          deficitDelta: 4,
          marketConfidenceDelta: 1,
          world: { crimeDelta: -5, relationDeltas: { brazil: 5, paraguay: -3 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_migracion_bolivia',
    category: 'social',
    titleKey: 'event.vecinos_migracion_bolivia.title',
    bodyKey: 'event.vecinos_migracion_bolivia.body',
    weight: 5,
    minTurn: 3,
    choices: [
      {
        id: 'vecinos_migracion_bolivia_a',
        textKey: 'event.vecinos_migracion_bolivia.choice_a',
        effects: {
          popularityDelta: -3,
          stabilityDelta: 2,
          deficitDelta: 2,
          world: { relationDeltas: { bolivia: 10 }, provinceUnrestDelta: { buenos_aires: -4 } },
        },
      },
      {
        id: 'vecinos_migracion_bolivia_b',
        textKey: 'event.vecinos_migracion_bolivia.choice_b',
        effects: {
          popularityDelta: 4,
          stabilityDelta: -1,
          world: { relationDeltas: { bolivia: -10 }, provinceUnrestDelta: { tucuman: 4 } },
        },
      },
      {
        id: 'vecinos_migracion_bolivia_c',
        textKey: 'event.vecinos_migracion_bolivia.choice_c',
        effects: {
          popularityDelta: 2,
          deficitDelta: -2,
          mediaCredibilityDelta: -2,
          world: { relationDeltas: { bolivia: -5 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_crisis_bolivia',
    category: 'international',
    titleKey: 'event.vecinos_crisis_bolivia.title',
    bodyKey: 'event.vecinos_crisis_bolivia.body',
    weight: 4,
    minTurn: 7,
    choices: [
      {
        id: 'vecinos_crisis_bolivia_a',
        textKey: 'event.vecinos_crisis_bolivia.choice_a',
        effects: {
          popularityDelta: -2,
          mediaCredibilityDelta: 3,
          world: { relationDeltas: { bolivia: -12 } },
        },
      },
      {
        id: 'vecinos_crisis_bolivia_b',
        textKey: 'event.vecinos_crisis_bolivia.choice_b',
        effects: {
          popularityDelta: 1,
          mediaCredibilityDelta: -4,
          marketConfidenceDelta: 2,
          world: { relationDeltas: { bolivia: 10 } },
        },
      },
      {
        id: 'vecinos_crisis_bolivia_c',
        textKey: 'event.vecinos_crisis_bolivia.choice_c',
        effects: {
          deficitDelta: 1,
          mediaCredibilityDelta: 3,
          world: { relationDeltas: { bolivia: 4, brazil: 5, uruguay: 3 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_brasil_tensiones',
    category: 'international',
    titleKey: 'event.vecinos_brasil_tensiones.title',
    bodyKey: 'event.vecinos_brasil_tensiones.body',
    weight: 4,
    minTurn: 5,
    choices: [
      {
        id: 'vecinos_brasil_tensiones_a',
        textKey: 'event.vecinos_brasil_tensiones.choice_a',
        effects: {
          popularityDelta: 5,
          marketConfidenceDelta: -2,
          world: { relationDeltas: { brazil: -12 } },
        },
      },
      {
        id: 'vecinos_brasil_tensiones_b',
        textKey: 'event.vecinos_brasil_tensiones.choice_b',
        effects: { popularityDelta: -1, mediaCredibilityDelta: 2, world: { relationDeltas: { brazil: 6 } } },
      },
      {
        id: 'vecinos_brasil_tensiones_c',
        textKey: 'event.vecinos_brasil_tensiones.choice_c',
        effects: {
          popularityDelta: 3,
          gdpGrowthDelta: -1,
          foreignReservesDelta: 2,
          world: { relationDeltas: { brazil: -8 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_yacyreta',
    category: 'international',
    titleKey: 'event.vecinos_yacyreta.title',
    bodyKey: 'event.vecinos_yacyreta.body',
    weight: 3,
    minTurn: 8,
    choices: [
      {
        id: 'vecinos_yacyreta_a',
        textKey: 'event.vecinos_yacyreta.choice_a',
        effects: { deficitDelta: 5, popularityDelta: -3, world: { relationDeltas: { paraguay: 12 } } },
      },
      {
        id: 'vecinos_yacyreta_b',
        textKey: 'event.vecinos_yacyreta.choice_b',
        effects: { deficitDelta: -3, mediaCredibilityDelta: 1, world: { relationDeltas: { paraguay: -4 } } },
      },
      {
        id: 'vecinos_yacyreta_c',
        textKey: 'event.vecinos_yacyreta.choice_c',
        effects: { inflationDelta: -2, deficitDelta: 1, world: { relationDeltas: { paraguay: 3 } } },
      },
    ],
  },
  {
    id: 'vecinos_refugiados_venezolanos',
    category: 'social',
    titleKey: 'event.vecinos_refugiados_venezolanos.title',
    bodyKey: 'event.vecinos_refugiados_venezolanos.body',
    weight: 4,
    minTurn: 6,
    choices: [
      {
        id: 'vecinos_refugiados_venezolanos_a',
        textKey: 'event.vecinos_refugiados_venezolanos.choice_a',
        effects: {
          popularityDelta: -2,
          stabilityDelta: -2,
          deficitDelta: 3,
          mediaCredibilityDelta: 4,
          world: { relationDeltas: { venezuela: 10 } },
        },
      },
      {
        id: 'vecinos_refugiados_venezolanos_b',
        textKey: 'event.vecinos_refugiados_venezolanos.choice_b',
        effects: { popularityDelta: 1, deficitDelta: 1, world: { relationDeltas: { venezuela: 3 } } },
      },
      {
        id: 'vecinos_refugiados_venezolanos_c',
        textKey: 'event.vecinos_refugiados_venezolanos.choice_c',
        effects: {
          popularityDelta: 3,
          mediaCredibilityDelta: -4,
          world: { relationDeltas: { venezuela: -10, usa: 3 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_tunel_andino',
    category: 'international',
    titleKey: 'event.vecinos_tunel_andino.title',
    bodyKey: 'event.vecinos_tunel_andino.body',
    weight: 3,
    minTurn: 6,
    requiredWorld: 'ally:chile',
    choices: [
      {
        id: 'vecinos_tunel_andino_a',
        textKey: 'event.vecinos_tunel_andino.choice_a',
        effects: {
          gdpGrowthDelta: 1.5,
          deficitDelta: 6,
          world: { relationDeltas: { chile: 6 }, provinceUnrestDelta: { mendoza: -8 } },
        },
      },
      {
        id: 'vecinos_tunel_andino_b',
        textKey: 'event.vecinos_tunel_andino.choice_b',
        effects: {
          gdpGrowthDelta: 1,
          foreignReservesDelta: 4,
          marketConfidenceDelta: 4,
          popularityDelta: -3,
          world: { relationDeltas: { chile: 2 } },
        },
      },
      {
        id: 'vecinos_tunel_andino_c',
        textKey: 'event.vecinos_tunel_andino.choice_c',
        effects: {
          deficitDelta: -2,
          world: { relationDeltas: { chile: -5 }, provinceUnrestDelta: { mendoza: 6 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_copa_america',
    category: 'international',
    titleKey: 'event.vecinos_copa_america.title',
    bodyKey: 'event.vecinos_copa_america.body',
    weight: 4,
    minTurn: 4,
    choices: [
      {
        id: 'vecinos_copa_america_a',
        textKey: 'event.vecinos_copa_america.choice_a',
        effects: {
          popularityDelta: 3,
          deficitDelta: 3,
          mediaCredibilityDelta: 2,
          world: { relationDeltas: { chile: 6, uruguay: 6 } },
        },
      },
      {
        id: 'vecinos_copa_america_b',
        textKey: 'event.vecinos_copa_america.choice_b',
        effects: {
          popularityDelta: 5,
          deficitDelta: 5,
          world: { relationDeltas: { chile: -3, uruguay: -3 } },
        },
      },
      {
        id: 'vecinos_copa_america_c',
        textKey: 'event.vecinos_copa_america.choice_c',
        effects: { popularityDelta: -2, deficitDelta: -3, mediaCredibilityDelta: 1 },
      },
    ],
  },
  {
    id: 'vecinos_extradicion',
    category: 'international',
    titleKey: 'event.vecinos_extradicion.title',
    bodyKey: 'event.vecinos_extradicion.body',
    weight: 3,
    minTurn: 7,
    choices: [
      {
        id: 'vecinos_extradicion_a',
        textKey: 'event.vecinos_extradicion.choice_a',
        effects: { popularityDelta: -2, mediaCredibilityDelta: 4, world: { relationDeltas: { chile: 10 } } },
      },
      {
        id: 'vecinos_extradicion_b',
        textKey: 'event.vecinos_extradicion.choice_b',
        effects: { popularityDelta: 1, mediaCredibilityDelta: -2, world: { relationDeltas: { chile: -5 } } },
      },
      {
        id: 'vecinos_extradicion_c',
        textKey: 'event.vecinos_extradicion.choice_c',
        effects: { popularityDelta: 3, mediaCredibilityDelta: -3, world: { relationDeltas: { chile: -12 } } },
      },
    ],
  },
  {
    id: 'vecinos_brasil_devaluacion',
    category: 'economic',
    titleKey: 'event.vecinos_brasil_devaluacion.title',
    bodyKey: 'event.vecinos_brasil_devaluacion.body',
    weight: 4,
    minTurn: 9,
    requiredWorld: 'deal:brazil',
    choices: [
      {
        id: 'vecinos_brasil_devaluacion_a',
        textKey: 'event.vecinos_brasil_devaluacion.choice_a',
        effects: {
          currencyStrengthDelta: -8,
          inflationDelta: 5,
          gdpGrowthDelta: 1,
          marketConfidenceDelta: -3,
          world: { relationDeltas: { brazil: 3 } },
        },
      },
      {
        id: 'vecinos_brasil_devaluacion_b',
        textKey: 'event.vecinos_brasil_devaluacion.choice_b',
        effects: { deficitDelta: 6, gdpGrowthDelta: 0.5, popularityDelta: 3, stabilityDelta: 2 },
      },
      {
        id: 'vecinos_brasil_devaluacion_c',
        textKey: 'event.vecinos_brasil_devaluacion.choice_c',
        effects: {
          popularityDelta: 4,
          marketConfidenceDelta: -2,
          gdpGrowthDelta: -0.5,
          world: { relationDeltas: { brazil: -10 } },
        },
      },
    ],
  },
  {
    id: 'vecinos_brasil_credito',
    category: 'international',
    titleKey: 'event.vecinos_brasil_credito.title',
    bodyKey: 'event.vecinos_brasil_credito.body',
    weight: 3,
    minTurn: 6,
    requiredWorld: 'ally:brazil',
    choices: [
      {
        id: 'vecinos_brasil_credito_a',
        textKey: 'event.vecinos_brasil_credito.choice_a',
        effects: {
          foreignReservesDelta: 8,
          gdpGrowthDelta: 1.5,
          deficitDelta: 3,
          world: { relationDeltas: { brazil: 5 } },
        },
      },
      {
        id: 'vecinos_brasil_credito_b',
        textKey: 'event.vecinos_brasil_credito.choice_b',
        effects: {
          marketConfidenceDelta: 6,
          currencyStrengthDelta: 3,
          world: { relationDeltas: { brazil: 3 } },
        },
      },
      {
        id: 'vecinos_brasil_credito_c',
        textKey: 'event.vecinos_brasil_credito.choice_c',
        effects: { popularityDelta: 3, mediaCredibilityDelta: 2, world: { relationDeltas: { brazil: -3 } } },
      },
    ],
  },
  {
    id: 'vecinos_chile_conflicto',
    category: 'international',
    titleKey: 'event.vecinos_chile_conflicto.title',
    bodyKey: 'event.vecinos_chile_conflicto.body',
    weight: 120,
    minTurn: 6,
    requiredChoice: { cardId: 'vecinos_hielos_continentales', choiceIndexes: [1, 2] },
    choices: [
      {
        id: 'vecinos_chile_conflicto_a',
        textKey: 'event.vecinos_chile_conflicto.choice_a',
        effects: {
          popularityDelta: 4,
          deficitDelta: 2,
          world: { relationDeltas: { chile: -10 }, provinceUnrestDelta: { mendoza: 8 } },
        },
      },
      {
        id: 'vecinos_chile_conflicto_b',
        textKey: 'event.vecinos_chile_conflicto.choice_b',
        effects: {
          popularityDelta: -3,
          deficitDelta: 3,
          mediaCredibilityDelta: 2,
          world: { relationDeltas: { chile: 12 } },
        },
      },
      {
        id: 'vecinos_chile_conflicto_c',
        textKey: 'event.vecinos_chile_conflicto.choice_c',
        effects: {
          mediaCredibilityDelta: 3,
          marketConfidenceDelta: 1,
          world: { relationDeltas: { chile: 3, brazil: 4 } },
        },
      },
    ],
  },
];
