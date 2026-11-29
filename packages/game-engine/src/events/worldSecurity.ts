import type { EventCard } from '../types.js';

export const WORLD_SECURITY_CARDS: EventCard[] = [
  {
    id: 'seguridad_mano_dura',
    category: 'social',
    titleKey: 'event.seguridad_mano_dura.title',
    bodyKey: 'event.seguridad_mano_dura.body',
    weight: 7,
    requiredWorld: 'highCrime',
    choices: [
      {
        id: 'seguridad_mano_dura_a',
        textKey: 'event.seguridad_mano_dura.choice_a',
        effects: {
          popularityDelta: 5,
          stabilityDelta: -4,
          mediaCredibilityDelta: -6,
          world: { crimeDelta: -10, injuredDelta: 200 },
        },
      },
      {
        id: 'seguridad_mano_dura_b',
        textKey: 'event.seguridad_mano_dura.choice_b',
        effects: { deficitDelta: 5, stabilityDelta: 3, world: { crimeDelta: -4 } },
      },
      {
        id: 'seguridad_mano_dura_c',
        textKey: 'event.seguridad_mano_dura.choice_c',
        effects: { popularityDelta: 2, mediaCredibilityDelta: -6, stabilityDelta: -3 },
      },
    ],
  },
  {
    id: 'seguridad_gendarmeria_rosario',
    category: 'social',
    titleKey: 'event.seguridad_gendarmeria_rosario.title',
    bodyKey: 'event.seguridad_gendarmeria_rosario.body',
    weight: 7,
    requiredWorld: 'unrest:santa_fe',
    choices: [
      {
        id: 'seguridad_gendarmeria_rosario_a',
        textKey: 'event.seguridad_gendarmeria_rosario.choice_a',
        effects: {
          deficitDelta: 5,
          popularityDelta: 4,
          mediaCredibilityDelta: -2,
          world: { crimeDelta: -5, provinceUnrestDelta: { santa_fe: -15 } },
        },
      },
      {
        id: 'seguridad_gendarmeria_rosario_b',
        textKey: 'event.seguridad_gendarmeria_rosario.choice_b',
        effects: {
          deficitDelta: -2,
          popularityDelta: -4,
          stabilityDelta: -3,
          world: { provinceUnrestDelta: { santa_fe: 10 } },
        },
      },
    ],
  },
  {
    id: 'provincia_amba_contagios',
    category: 'social',
    titleKey: 'event.provincia_amba_contagios.title',
    bodyKey: 'event.provincia_amba_contagios.body',
    weight: 6,
    requiredWorld: 'pandemic',
    choices: [
      {
        id: 'provincia_amba_contagios_a',
        textKey: 'event.provincia_amba_contagios.choice_a',
        effects: {
          gdpGrowthDelta: -1.5,
          deficitDelta: 3,
          popularityDelta: -3,
          world: { pandemicPolicy: 'lockdown', provinceUnrestDelta: { buenos_aires: 10 } },
        },
      },
      {
        id: 'provincia_amba_contagios_b',
        textKey: 'event.provincia_amba_contagios.choice_b',
        effects: { mediaCredibilityDelta: -3, stabilityDelta: -4 },
      },
    ],
  },
  {
    id: 'provincia_tucuman_hospitales',
    category: 'social',
    titleKey: 'event.provincia_tucuman_hospitales.title',
    bodyKey: 'event.provincia_tucuman_hospitales.body',
    weight: 6,
    requiredWorld: 'unrest:tucuman',
    choices: [
      {
        id: 'provincia_tucuman_hospitales_a',
        textKey: 'event.provincia_tucuman_hospitales.choice_a',
        effects: { deficitDelta: 5, popularityDelta: 3, world: { provinceUnrestDelta: { tucuman: -15 } } },
      },
      {
        id: 'provincia_tucuman_hospitales_b',
        textKey: 'event.provincia_tucuman_hospitales.choice_b',
        effects: {
          deficitDelta: -2,
          popularityDelta: -3,
          stabilityDelta: -3,
          world: { provinceUnrestDelta: { tucuman: 10 } },
        },
      },
    ],
  },
  {
    id: 'provincia_vaca_muerta_paro',
    category: 'economic',
    titleKey: 'event.provincia_vaca_muerta_paro.title',
    bodyKey: 'event.provincia_vaca_muerta_paro.body',
    weight: 6,
    requiredWorld: 'unrest:neuquen',
    choices: [
      {
        id: 'provincia_vaca_muerta_paro_a',
        textKey: 'event.provincia_vaca_muerta_paro.choice_a',
        effects: {
          gdpGrowthDelta: 1,
          foreignReservesDelta: -3,
          deficitDelta: 3,
          inflationDelta: 2,
          world: { provinceUnrestDelta: { neuquen: -15 } },
        },
      },
      {
        id: 'provincia_vaca_muerta_paro_b',
        textKey: 'event.provincia_vaca_muerta_paro.choice_b',
        effects: {
          stabilityDelta: -6,
          popularityDelta: -4,
          gdpGrowthDelta: 0.5,
          foreignReservesDelta: 3,
          world: { provinceUnrestDelta: { neuquen: 12 } },
        },
      },
      {
        id: 'provincia_vaca_muerta_paro_c',
        textKey: 'event.provincia_vaca_muerta_paro.choice_c',
        effects: {
          gdpGrowthDelta: -0.5,
          mediaCredibilityDelta: 3,
          stabilityDelta: 2,
          world: { provinceUnrestDelta: { neuquen: -5 } },
        },
      },
    ],
  },
  {
    id: 'provincia_cordoba_campo',
    category: 'economic',
    titleKey: 'event.provincia_cordoba_campo.title',
    bodyKey: 'event.provincia_cordoba_campo.body',
    weight: 5,
    requiredWorld: 'unrest:cordoba',
    choices: [
      {
        id: 'provincia_cordoba_campo_a',
        textKey: 'event.provincia_cordoba_campo.choice_a',
        effects: {
          deficitDelta: 5,
          gdpGrowthDelta: 1,
          popularityDelta: 3,
          marketConfidenceDelta: 3,
          world: { provinceUnrestDelta: { cordoba: -15 } },
        },
      },
      {
        id: 'provincia_cordoba_campo_b',
        textKey: 'event.provincia_cordoba_campo.choice_b',
        effects: {
          foreignReservesDelta: 3,
          deficitDelta: -3,
          stabilityDelta: -4,
          popularityDelta: -3,
          world: { provinceUnrestDelta: { cordoba: 10 } },
        },
      },
      {
        id: 'provincia_cordoba_campo_c',
        textKey: 'event.provincia_cordoba_campo.choice_c',
        effects: {
          mediaCredibilityDelta: 2,
          stabilityDelta: 1,
          popularityDelta: -1,
          world: { provinceUnrestDelta: { cordoba: -5 } },
        },
      },
    ],
  },
  {
    id: 'provincia_mendoza_frontera',
    category: 'international',
    titleKey: 'event.provincia_mendoza_frontera.title',
    bodyKey: 'event.provincia_mendoza_frontera.body',
    weight: 4,
    minTurn: 6,
    choices: [
      {
        id: 'provincia_mendoza_frontera_a',
        textKey: 'event.provincia_mendoza_frontera.choice_a',
        effects: {
          deficitDelta: 4,
          stabilityDelta: 2,
          world: { crimeDelta: -4, relationDeltas: { chile: 5 } },
        },
      },
      {
        id: 'provincia_mendoza_frontera_b',
        textKey: 'event.provincia_mendoza_frontera.choice_b',
        effects: {
          popularityDelta: 2,
          gdpGrowthDelta: -0.5,
          marketConfidenceDelta: -2,
          world: { crimeDelta: -6, relationDeltas: { chile: -10 } },
        },
      },
      {
        id: 'provincia_mendoza_frontera_c',
        textKey: 'event.provincia_mendoza_frontera.choice_c',
        effects: {
          deficitDelta: -2,
          stabilityDelta: -2,
          mediaCredibilityDelta: -3,
          world: { crimeDelta: 5 },
        },
      },
    ],
  },
  {
    id: 'seguridad_saqueos',
    category: 'social',
    titleKey: 'event.seguridad_saqueos.title',
    bodyKey: 'event.seguridad_saqueos.body',
    weight: 5,
    requiredWorld: 'highCrime',
    choices: [
      {
        id: 'seguridad_saqueos_a',
        textKey: 'event.seguridad_saqueos.choice_a',
        effects: {
          stabilityDelta: -5,
          popularityDelta: -5,
          mediaCredibilityDelta: -4,
          world: { injuredDelta: 500, crimeDelta: -6 },
        },
      },
      {
        id: 'seguridad_saqueos_b',
        textKey: 'event.seguridad_saqueos.choice_b',
        effects: { deficitDelta: 6, popularityDelta: 3, stabilityDelta: 3, world: { crimeDelta: -3 } },
      },
    ],
  },
];
