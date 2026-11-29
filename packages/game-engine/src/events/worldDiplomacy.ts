import type { EventCard } from '../types.js';

export const WORLD_DIPLOMACY_CARDS: EventCard[] = [
  {
    id: 'comercio_mercosur_ue',
    category: 'international',
    titleKey: 'event.comercio_mercosur_ue.title',
    bodyKey: 'event.comercio_mercosur_ue.body',
    weight: 5,
    minTurn: 5,
    requiredWorld: 'noDeal:eu',
    choices: [
      {
        id: 'comercio_mercosur_ue_a',
        textKey: 'event.comercio_mercosur_ue.choice_a',
        effects: {
          foreignReservesDelta: 6,
          gdpGrowthDelta: 1,
          popularityDelta: -2,
          stabilityDelta: -2,
          world: { tradeDeal: 'eu' },
        },
      },
      {
        id: 'comercio_mercosur_ue_b',
        textKey: 'event.comercio_mercosur_ue.choice_b',
        effects: {
          foreignReservesDelta: 2,
          mediaCredibilityDelta: 3,
          popularityDelta: 1,
          world: { relationDeltas: { eu: 5 } },
        },
      },
      {
        id: 'comercio_mercosur_ue_c',
        textKey: 'event.comercio_mercosur_ue.choice_c',
        effects: {
          popularityDelta: 3,
          foreignReservesDelta: -2,
          marketConfidenceDelta: -3,
          world: { relationDeltas: { eu: -10 } },
        },
      },
    ],
  },
  {
    id: 'comercio_swap_china',
    category: 'international',
    titleKey: 'event.comercio_swap_china.title',
    bodyKey: 'event.comercio_swap_china.body',
    weight: 6,
    minTurn: 4,
    requiredWorld: 'noDeal:china',
    choices: [
      {
        id: 'comercio_swap_china_a',
        textKey: 'event.comercio_swap_china.choice_a',
        effects: {
          foreignReservesDelta: 10,
          currencyStrengthDelta: 4,
          marketConfidenceDelta: -3,
          world: { tradeDeal: 'china' },
        },
      },
      {
        id: 'comercio_swap_china_b',
        textKey: 'event.comercio_swap_china.choice_b',
        effects: {
          foreignReservesDelta: 5,
          marketConfidenceDelta: 1,
          world: { relationDeltas: { china: 5 } },
        },
      },
      {
        id: 'comercio_swap_china_c',
        textKey: 'event.comercio_swap_china.choice_c',
        effects: {
          foreignReservesDelta: -4,
          marketConfidenceDelta: 3,
          mediaCredibilityDelta: 2,
          world: { relationDeltas: { china: -10 } },
        },
      },
    ],
  },
  {
    id: 'comercio_tlc_eeuu',
    category: 'international',
    titleKey: 'event.comercio_tlc_eeuu.title',
    bodyKey: 'event.comercio_tlc_eeuu.body',
    weight: 4,
    minTurn: 6,
    requiredWorld: 'noDeal:usa',
    choices: [
      {
        id: 'comercio_tlc_eeuu_a',
        textKey: 'event.comercio_tlc_eeuu.choice_a',
        effects: {
          marketConfidenceDelta: 8,
          foreignReservesDelta: 5,
          popularityDelta: -4,
          stabilityDelta: -3,
          world: { tradeDeal: 'usa' },
        },
      },
      {
        id: 'comercio_tlc_eeuu_b',
        textKey: 'event.comercio_tlc_eeuu.choice_b',
        effects: { marketConfidenceDelta: 3, foreignReservesDelta: 2, world: { relationDeltas: { usa: 5 } } },
      },
      {
        id: 'comercio_tlc_eeuu_c',
        textKey: 'event.comercio_tlc_eeuu.choice_c',
        effects: {
          popularityDelta: 4,
          stabilityDelta: 2,
          marketConfidenceDelta: -3,
          world: { relationDeltas: { usa: -10 } },
        },
      },
    ],
  },
  {
    id: 'comercio_petroleo_venezuela',
    category: 'international',
    titleKey: 'event.comercio_petroleo_venezuela.title',
    bodyKey: 'event.comercio_petroleo_venezuela.body',
    weight: 4,
    minTurn: 5,
    requiredWorld: 'noDeal:venezuela',
    choices: [
      {
        id: 'comercio_petroleo_venezuela_a',
        textKey: 'event.comercio_petroleo_venezuela.choice_a',
        effects: {
          foreignReservesDelta: 5,
          inflationDelta: -3,
          marketConfidenceDelta: -6,
          mediaCredibilityDelta: -4,
          world: { tradeDeal: 'venezuela' },
        },
      },
      {
        id: 'comercio_petroleo_venezuela_b',
        textKey: 'event.comercio_petroleo_venezuela.choice_b',
        effects: {
          marketConfidenceDelta: 3,
          popularityDelta: -2,
          world: { relationDeltas: { venezuela: -10 } },
        },
      },
    ],
  },
  {
    id: 'comercio_medicos_cuba',
    category: 'international',
    titleKey: 'event.comercio_medicos_cuba.title',
    bodyKey: 'event.comercio_medicos_cuba.body',
    weight: 4,
    minTurn: 4,
    requiredWorld: 'noDeal:cuba',
    choices: [
      {
        id: 'comercio_medicos_cuba_a',
        textKey: 'event.comercio_medicos_cuba.choice_a',
        effects: {
          popularityDelta: 4,
          mediaCredibilityDelta: -6,
          marketConfidenceDelta: -3,
          world: { tradeDeal: 'cuba' },
        },
      },
      {
        id: 'comercio_medicos_cuba_b',
        textKey: 'event.comercio_medicos_cuba.choice_b',
        effects: {
          popularityDelta: -3,
          mediaCredibilityDelta: 4,
          marketConfidenceDelta: 2,
          world: { relationDeltas: { cuba: -8 } },
        },
      },
    ],
  },
  {
    id: 'comercio_iran',
    category: 'international',
    titleKey: 'event.comercio_iran.title',
    bodyKey: 'event.comercio_iran.body',
    weight: 4,
    minTurn: 8,
    requiredWorld: 'noDeal:iran',
    choices: [
      {
        id: 'comercio_iran_a',
        textKey: 'event.comercio_iran.choice_a',
        effects: {
          foreignReservesDelta: 6,
          marketConfidenceDelta: -8,
          mediaCredibilityDelta: -3,
          world: { tradeDeal: 'iran' },
        },
      },
      {
        id: 'comercio_iran_b',
        textKey: 'event.comercio_iran.choice_b',
        effects: {
          marketConfidenceDelta: 3,
          foreignReservesDelta: -2,
          world: { relationDeltas: { iran: -5 } },
        },
      },
    ],
  },
  {
    id: 'comercio_rusia_energia',
    category: 'international',
    titleKey: 'event.comercio_rusia_energia.title',
    bodyKey: 'event.comercio_rusia_energia.body',
    weight: 4,
    minTurn: 6,
    requiredWorld: 'noDeal:russia',
    choices: [
      {
        id: 'comercio_rusia_energia_a',
        textKey: 'event.comercio_rusia_energia.choice_a',
        effects: {
          foreignReservesDelta: 5,
          deficitDelta: -3,
          inflationDelta: -2,
          marketConfidenceDelta: -5,
          world: { tradeDeal: 'russia' },
        },
      },
      {
        id: 'comercio_rusia_energia_b',
        textKey: 'event.comercio_rusia_energia.choice_b',
        effects: { marketConfidenceDelta: 3, popularityDelta: -2, world: { relationDeltas: { russia: -8 } } },
      },
    ],
  },
  {
    id: 'comercio_brics',
    category: 'international',
    titleKey: 'event.comercio_brics.title',
    bodyKey: 'event.comercio_brics.body',
    weight: 4,
    minTurn: 8,
    choices: [
      {
        id: 'comercio_brics_a',
        textKey: 'event.comercio_brics.choice_a',
        effects: {
          foreignReservesDelta: 8,
          gdpGrowthDelta: 1,
          popularityDelta: 3,
          marketConfidenceDelta: -5,
          world: { relationDeltas: { china: 15, russia: 10, usa: -15, eu: -10 } },
        },
      },
      {
        id: 'comercio_brics_b',
        textKey: 'event.comercio_brics.choice_b',
        effects: {
          foreignReservesDelta: 2,
          mediaCredibilityDelta: 2,
          world: { relationDeltas: { china: 5, russia: 3, usa: -3 } },
        },
      },
      {
        id: 'comercio_brics_c',
        textKey: 'event.comercio_brics.choice_c',
        effects: { marketConfidenceDelta: 3, popularityDelta: -2 },
      },
    ],
  },
  {
    id: 'comercio_gas_bolivia',
    category: 'international',
    titleKey: 'event.comercio_gas_bolivia.title',
    bodyKey: 'event.comercio_gas_bolivia.body',
    weight: 5,
    minTurn: 3,
    requiredWorld: 'noDeal:bolivia',
    choices: [
      {
        id: 'comercio_gas_bolivia_a',
        textKey: 'event.comercio_gas_bolivia.choice_a',
        effects: {
          deficitDelta: 4,
          inflationDelta: -4,
          gdpGrowthDelta: 0.5,
          stabilityDelta: 3,
          world: { tradeDeal: 'bolivia' },
        },
      },
      {
        id: 'comercio_gas_bolivia_b',
        textKey: 'event.comercio_gas_bolivia.choice_b',
        effects: {
          inflationDelta: 4,
          stabilityDelta: -3,
          popularityDelta: -2,
          world: { relationDeltas: { bolivia: -10 } },
        },
      },
    ],
  },
  {
    id: 'comercio_gas_chile',
    category: 'international',
    titleKey: 'event.comercio_gas_chile.title',
    bodyKey: 'event.comercio_gas_chile.body',
    weight: 4,
    minTurn: 4,
    requiredWorld: 'noDeal:chile',
    choices: [
      {
        id: 'comercio_gas_chile_a',
        textKey: 'event.comercio_gas_chile.choice_a',
        effects: {
          foreignReservesDelta: 6,
          gdpGrowthDelta: 1,
          deficitDelta: 3,
          world: { tradeDeal: 'chile' },
        },
      },
      {
        id: 'comercio_gas_chile_b',
        textKey: 'event.comercio_gas_chile.choice_b',
        effects: {
          inflationDelta: -2,
          foreignReservesDelta: -2,
          popularityDelta: 2,
          world: { relationDeltas: { chile: -8 } },
        },
      },
    ],
  },
  {
    id: 'comercio_puerto_uruguay',
    category: 'international',
    titleKey: 'event.comercio_puerto_uruguay.title',
    bodyKey: 'event.comercio_puerto_uruguay.body',
    weight: 4,
    minTurn: 3,
    requiredWorld: 'noDeal:uruguay',
    choices: [
      {
        id: 'comercio_puerto_uruguay_a',
        textKey: 'event.comercio_puerto_uruguay.choice_a',
        effects: {
          foreignReservesDelta: 3,
          gdpGrowthDelta: 0.5,
          deficitDelta: -2,
          stabilityDelta: -3,
          world: { tradeDeal: 'uruguay' },
        },
      },
      {
        id: 'comercio_puerto_uruguay_b',
        textKey: 'event.comercio_puerto_uruguay.choice_b',
        effects: {
          stabilityDelta: 3,
          popularityDelta: 2,
          deficitDelta: 3,
          world: { relationDeltas: { uruguay: -8 } },
        },
      },
    ],
  },
  {
    id: 'comercio_itaipu_paraguay',
    category: 'international',
    titleKey: 'event.comercio_itaipu_paraguay.title',
    bodyKey: 'event.comercio_itaipu_paraguay.body',
    weight: 4,
    minTurn: 4,
    requiredWorld: 'noDeal:paraguay',
    choices: [
      {
        id: 'comercio_itaipu_paraguay_a',
        textKey: 'event.comercio_itaipu_paraguay.choice_a',
        effects: {
          inflationDelta: -3,
          deficitDelta: 2,
          foreignReservesDelta: 2,
          world: { tradeDeal: 'paraguay' },
        },
      },
      {
        id: 'comercio_itaipu_paraguay_b',
        textKey: 'event.comercio_itaipu_paraguay.choice_b',
        effects: { popularityDelta: 2, inflationDelta: 1, world: { relationDeltas: { paraguay: -8 } } },
      },
    ],
  },
  {
    id: 'comercio_brasil_industria',
    category: 'international',
    titleKey: 'event.comercio_brasil_industria.title',
    bodyKey: 'event.comercio_brasil_industria.body',
    weight: 5,
    minTurn: 5,
    requiredWorld: 'noDeal:brazil',
    choices: [
      {
        id: 'comercio_brasil_industria_a',
        textKey: 'event.comercio_brasil_industria.choice_a',
        effects: {
          gdpGrowthDelta: 1.5,
          foreignReservesDelta: 4,
          stabilityDelta: -2,
          popularityDelta: 2,
          world: { tradeDeal: 'brazil' },
        },
      },
      {
        id: 'comercio_brasil_industria_b',
        textKey: 'event.comercio_brasil_industria.choice_b',
        effects: { gdpGrowthDelta: 0.5, foreignReservesDelta: 1, world: { relationDeltas: { brazil: 5 } } },
      },
      {
        id: 'comercio_brasil_industria_c',
        textKey: 'event.comercio_brasil_industria.choice_c',
        effects: {
          popularityDelta: 3,
          stabilityDelta: 2,
          gdpGrowthDelta: -1,
          world: { relationDeltas: { brazil: -10 } },
        },
      },
    ],
  },
  {
    id: 'diplomacia_embajador_eeuu',
    category: 'international',
    titleKey: 'event.diplomacia_embajador_eeuu.title',
    bodyKey: 'event.diplomacia_embajador_eeuu.body',
    weight: 4,
    minTurn: 6,
    requiredWorld: 'deal:china',
    choices: [
      {
        id: 'diplomacia_embajador_eeuu_a',
        textKey: 'event.diplomacia_embajador_eeuu.choice_a',
        effects: {
          popularityDelta: -3,
          mediaCredibilityDelta: -3,
          marketConfidenceDelta: 3,
          world: { relationDeltas: { usa: 10, china: -10 } },
        },
      },
      {
        id: 'diplomacia_embajador_eeuu_b',
        textKey: 'event.diplomacia_embajador_eeuu.choice_b',
        effects: {
          popularityDelta: 6,
          stabilityDelta: 2,
          marketConfidenceDelta: -4,
          world: { relationDeltas: { usa: -15 } },
        },
      },
    ],
  },
];
