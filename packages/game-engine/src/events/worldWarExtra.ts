import type { EventCard } from '../types.js';

export const WORLD_WAR_EXTRA_CARDS: EventCard[] = [
  {
    id: 'guerra_armas_eeuu',
    category: 'international',
    titleKey: 'event.guerra_armas_eeuu.title',
    bodyKey: 'event.guerra_armas_eeuu.body',
    weight: 5,
    minTurn: 3,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_armas_eeuu_a',
        textKey: 'event.guerra_armas_eeuu.choice_a',
        effects: {
          deficitDelta: 6,
          foreignReservesDelta: -4,
          popularityDelta: -2,
          world: { warProgressDelta: 12, relationDeltas: { usa: 10 } },
        },
      },
      {
        id: 'guerra_armas_eeuu_b',
        textKey: 'event.guerra_armas_eeuu.choice_b',
        effects: { deficitDelta: 2, world: { warProgressDelta: 5, relationDeltas: { usa: 3 } } },
      },
      {
        id: 'guerra_armas_eeuu_c',
        textKey: 'event.guerra_armas_eeuu.choice_c',
        effects: { popularityDelta: 2, stabilityDelta: 1, world: { relationDeltas: { usa: -5 } } },
      },
    ],
  },
  {
    id: 'guerra_armas_rusia',
    category: 'international',
    titleKey: 'event.guerra_armas_rusia.title',
    bodyKey: 'event.guerra_armas_rusia.body',
    weight: 4,
    minTurn: 5,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_armas_rusia_a',
        textKey: 'event.guerra_armas_rusia.choice_a',
        effects: {
          deficitDelta: 5,
          marketConfidenceDelta: -4,
          world: { warProgressDelta: 14, relationDeltas: { russia: 15, usa: -15 } },
        },
      },
      {
        id: 'guerra_armas_rusia_b',
        textKey: 'event.guerra_armas_rusia.choice_b',
        effects: {
          foreignReservesDelta: -3,
          inflationDelta: 2,
          world: { warProgressDelta: 8, relationDeltas: { russia: 8, usa: -5 } },
        },
      },
      {
        id: 'guerra_armas_rusia_c',
        textKey: 'event.guerra_armas_rusia.choice_c',
        effects: { marketConfidenceDelta: 3, popularityDelta: -1, world: { relationDeltas: { russia: -5 } } },
      },
    ],
  },
  {
    id: 'guerra_vaticano',
    category: 'international',
    titleKey: 'event.guerra_vaticano.title',
    bodyKey: 'event.guerra_vaticano.body',
    weight: 4,
    minTurn: 6,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_vaticano_a',
        textKey: 'event.guerra_vaticano.choice_a',
        effects: {
          popularityDelta: -4,
          mediaCredibilityDelta: 4,
          marketConfidenceDelta: 3,
          world: { warAction: 'withdraw', relationDeltas: { eu: 5 } },
        },
      },
      {
        id: 'guerra_vaticano_b',
        textKey: 'event.guerra_vaticano.choice_b',
        effects: { stabilityDelta: 3, popularityDelta: 1, world: { warProgressDelta: -4 } },
      },
      {
        id: 'guerra_vaticano_c',
        textKey: 'event.guerra_vaticano.choice_c',
        effects: { popularityDelta: 2, mediaCredibilityDelta: -3, stabilityDelta: -2 },
      },
    ],
  },
  {
    id: 'guerra_onu_alto_fuego',
    category: 'international',
    titleKey: 'event.guerra_onu_alto_fuego.title',
    bodyKey: 'event.guerra_onu_alto_fuego.body',
    weight: 4,
    minTurn: 7,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_onu_alto_fuego_a',
        textKey: 'event.guerra_onu_alto_fuego.choice_a',
        effects: {
          popularityDelta: -6,
          mediaCredibilityDelta: 5,
          marketConfidenceDelta: 3,
          world: { warAction: 'withdraw', relationDeltas: { usa: 5, eu: 5 } },
        },
      },
      {
        id: 'guerra_onu_alto_fuego_b',
        textKey: 'event.guerra_onu_alto_fuego.choice_b',
        effects: {
          stabilityDelta: 2,
          deficitDelta: -2,
          world: { warProgressDelta: -6, relationDeltas: { eu: 4 } },
        },
      },
      {
        id: 'guerra_onu_alto_fuego_c',
        textKey: 'event.guerra_onu_alto_fuego.choice_c',
        effects: {
          popularityDelta: 3,
          marketConfidenceDelta: -3,
          world: { relationDeltas: { eu: -8, usa: -5 } },
        },
      },
    ],
  },
  {
    id: 'guerra_bonos',
    category: 'international',
    titleKey: 'event.guerra_bonos.title',
    bodyKey: 'event.guerra_bonos.body',
    weight: 5,
    minTurn: 3,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_bonos_a',
        textKey: 'event.guerra_bonos.choice_a',
        effects: { foreignReservesDelta: 6, inflationDelta: 3, popularityDelta: 2 },
      },
      {
        id: 'guerra_bonos_b',
        textKey: 'event.guerra_bonos.choice_b',
        effects: { foreignReservesDelta: 4, deficitDelta: -5, popularityDelta: -5, stabilityDelta: -3 },
      },
      {
        id: 'guerra_bonos_c',
        textKey: 'event.guerra_bonos.choice_c',
        effects: { deficitDelta: -6, inflationDelta: 8, marketConfidenceDelta: -4 },
      },
    ],
  },
  {
    id: 'guerra_propaganda',
    category: 'international',
    titleKey: 'event.guerra_propaganda.title',
    bodyKey: 'event.guerra_propaganda.body',
    weight: 5,
    minTurn: 4,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_propaganda_a',
        textKey: 'event.guerra_propaganda.choice_a',
        effects: { popularityDelta: 4, mediaCredibilityDelta: -8, stabilityDelta: -2 },
      },
      {
        id: 'guerra_propaganda_b',
        textKey: 'event.guerra_propaganda.choice_b',
        effects: { mediaCredibilityDelta: 5, popularityDelta: -4, stabilityDelta: 1 },
      },
      {
        id: 'guerra_propaganda_c',
        textKey: 'event.guerra_propaganda.choice_c',
        effects: { popularityDelta: 6, mediaCredibilityDelta: -5, marketConfidenceDelta: -2 },
      },
    ],
  },
  {
    id: 'guerra_bloqueo_naval',
    category: 'international',
    titleKey: 'event.guerra_bloqueo_naval.title',
    bodyKey: 'event.guerra_bloqueo_naval.body',
    weight: 4,
    minTurn: 6,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_bloqueo_naval_a',
        textKey: 'event.guerra_bloqueo_naval.choice_a',
        effects: {
          deficitDelta: 4,
          foreignReservesDelta: -3,
          world: { warProgressDelta: 8, relationDeltas: { china: -5 } },
        },
      },
      {
        id: 'guerra_bloqueo_naval_b',
        textKey: 'event.guerra_bloqueo_naval.choice_b',
        effects: { deficitDelta: 3, stabilityDelta: 2, world: { warProgressDelta: 3 } },
      },
      {
        id: 'guerra_bloqueo_naval_c',
        textKey: 'event.guerra_bloqueo_naval.choice_c',
        effects: { marketConfidenceDelta: 2, popularityDelta: -2, world: { warProgressDelta: -4 } },
      },
    ],
  },
  {
    id: 'guerra_apoyo_vecinos',
    category: 'international',
    titleKey: 'event.guerra_apoyo_vecinos.title',
    bodyKey: 'event.guerra_apoyo_vecinos.body',
    weight: 4,
    minTurn: 5,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_apoyo_vecinos_a',
        textKey: 'event.guerra_apoyo_vecinos.choice_a',
        effects: {
          deficitDelta: 2,
          popularityDelta: -1,
          world: { warProgressDelta: 6, relationDeltas: { brazil: 10 } },
        },
      },
      {
        id: 'guerra_apoyo_vecinos_b',
        textKey: 'event.guerra_apoyo_vecinos.choice_b',
        effects: {
          stabilityDelta: 2,
          mediaCredibilityDelta: 2,
          world: { warProgressDelta: 3, relationDeltas: { chile: 10 } },
        },
      },
      {
        id: 'guerra_apoyo_vecinos_c',
        textKey: 'event.guerra_apoyo_vecinos.choice_c',
        effects: { popularityDelta: 3, world: { relationDeltas: { brazil: -6, chile: -6 } } },
      },
    ],
  },
  {
    id: 'guerra_protesta_conscriptos',
    category: 'social',
    titleKey: 'event.guerra_protesta_conscriptos.title',
    bodyKey: 'event.guerra_protesta_conscriptos.body',
    weight: 5,
    minTurn: 5,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_protesta_conscriptos_a',
        textKey: 'event.guerra_protesta_conscriptos.choice_a',
        effects: {
          popularityDelta: 3,
          world: { troopsDelta: -3, warProgressDelta: -3, provinceUnrestDelta: { cordoba: -10 } },
        },
      },
      {
        id: 'guerra_protesta_conscriptos_b',
        textKey: 'event.guerra_protesta_conscriptos.choice_b',
        effects: {
          stabilityDelta: -5,
          popularityDelta: -5,
          world: { troopsDelta: 5, provinceUnrestDelta: { cordoba: 12, tucuman: 8 } },
        },
      },
      {
        id: 'guerra_protesta_conscriptos_c',
        textKey: 'event.guerra_protesta_conscriptos.choice_c',
        effects: {
          popularityDelta: -3,
          mediaCredibilityDelta: -3,
          world: { provinceUnrestDelta: { santa_fe: -6, tucuman: 6 } },
        },
      },
    ],
  },
  {
    id: 'guerra_sanciones',
    category: 'international',
    titleKey: 'event.guerra_sanciones.title',
    bodyKey: 'event.guerra_sanciones.body',
    weight: 4,
    minTurn: 6,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_sanciones_a',
        textKey: 'event.guerra_sanciones.choice_a',
        effects: {
          mediaCredibilityDelta: 3,
          popularityDelta: -2,
          world: { warProgressDelta: -6, relationDeltas: { eu: 8, usa: 6 } },
        },
      },
      {
        id: 'guerra_sanciones_b',
        textKey: 'event.guerra_sanciones.choice_b',
        effects: {
          popularityDelta: 4,
          foreignReservesDelta: -6,
          marketConfidenceDelta: -5,
          world: { relationDeltas: { eu: -10, usa: -10 } },
        },
      },
      {
        id: 'guerra_sanciones_c',
        textKey: 'event.guerra_sanciones.choice_c',
        effects: {
          foreignReservesDelta: 3,
          marketConfidenceDelta: -2,
          world: { relationDeltas: { russia: 8, china: 8, usa: -8, eu: -8 } },
        },
      },
    ],
  },
  {
    id: 'guerra_espias',
    category: 'international',
    titleKey: 'event.guerra_espias.title',
    bodyKey: 'event.guerra_espias.body',
    weight: 4,
    minTurn: 8,
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_espias_a',
        textKey: 'event.guerra_espias.choice_a',
        effects: { stabilityDelta: -5, popularityDelta: -2, world: { warProgressDelta: 3 } },
      },
      {
        id: 'guerra_espias_b',
        textKey: 'event.guerra_espias.choice_b',
        effects: {
          mediaCredibilityDelta: -3,
          world: { warProgressDelta: 5, relationDeltas: { usa: 8 } },
        },
      },
      {
        id: 'guerra_espias_c',
        textKey: 'event.guerra_espias.choice_c',
        effects: { popularityDelta: 3, mediaCredibilityDelta: -5, stabilityDelta: -3 },
      },
    ],
  },
  {
    id: 'guerra_mision_paz_onu',
    category: 'international',
    titleKey: 'event.guerra_mision_paz_onu.title',
    bodyKey: 'event.guerra_mision_paz_onu.body',
    weight: 3,
    minTurn: 6,
    requiredWorld: 'noWar',
    choices: [
      {
        id: 'guerra_mision_paz_onu_a',
        textKey: 'event.guerra_mision_paz_onu.choice_a',
        effects: {
          popularityDelta: -3,
          deficitDelta: 3,
          mediaCredibilityDelta: 4,
          world: { warAction: 'start_foreign', relationDeltas: { usa: 6, eu: 6 } },
        },
      },
      {
        id: 'guerra_mision_paz_onu_b',
        textKey: 'event.guerra_mision_paz_onu.choice_b',
        effects: {
          deficitDelta: 2,
          mediaCredibilityDelta: 3,
          popularityDelta: 1,
          world: { relationDeltas: { eu: 4 } },
        },
      },
      {
        id: 'guerra_mision_paz_onu_c',
        textKey: 'event.guerra_mision_paz_onu.choice_c',
        effects: { popularityDelta: 2, world: { relationDeltas: { usa: -4, eu: -4 } } },
      },
    ],
  },
  {
    id: 'guerra_coalicion_usa',
    category: 'international',
    titleKey: 'event.guerra_coalicion_usa.title',
    bodyKey: 'event.guerra_coalicion_usa.body',
    weight: 3,
    minTurn: 8,
    requiredWorld: 'noWar',
    choices: [
      {
        id: 'guerra_coalicion_usa_a',
        textKey: 'event.guerra_coalicion_usa.choice_a',
        effects: {
          foreignReservesDelta: 6,
          popularityDelta: -6,
          world: { warAction: 'start_foreign', relationDeltas: { usa: 15 } },
        },
      },
      {
        id: 'guerra_coalicion_usa_b',
        textKey: 'event.guerra_coalicion_usa.choice_b',
        effects: { popularityDelta: -1, deficitDelta: 1, world: { relationDeltas: { usa: 5 } } },
      },
      {
        id: 'guerra_coalicion_usa_c',
        textKey: 'event.guerra_coalicion_usa.choice_c',
        effects: { popularityDelta: 3, marketConfidenceDelta: -3, world: { relationDeltas: { usa: -12 } } },
      },
    ],
  },
];
