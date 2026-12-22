import type { ChoiceEffect, CongressActionId, NumericEffectKey, SwingLegislatorId } from '@republica/game-engine';
import { translate } from './translate.js';

export const ACTION_LABELS: Record<CongressActionId, string> = {
  radical: 'Llamar al bloque radical',
  presupuesto: 'Ofrecer partida presupuestaria',
  cadena: 'Cadena nacional',
  gobernadores: 'Negociar con gobernadores',
  decreto: 'Sacarla por decreto',
};

export const LEGISLATOR_NAMES: Record<SwingLegislatorId, string> = {
  urquiza: 'Sen. Roberto Urquiza (Chaco)',
  ferreyra: 'Dip. Graciela Ferreyra (Salta)',
  dominguez: 'Sen. Carlos Domínguez (Entre Ríos)',
  paz: 'Dip. Valeria Paz (Neuquén)',
  villegas: 'Sen. Matías Villegas (Tucumán)',
  rios: 'Dip. Adriana Ríos (Corrientes)',
  medina: 'Sen. Jorge Medina (San Juan)',
  torres: 'Dip. Claudia Torres (Tierra del Fuego)',
  blanco: 'Sen. Ricardo Blanco (La Rioja)',
  caceres: 'Dip. Marta Cáceres (Misiones)',
};

const DESCRIBED_EFFECTS: NumericEffectKey[] = [
  'popularityDelta',
  'stabilityDelta',
  'mediaCredibilityDelta',
  'inflationDelta',
  'deficitDelta',
  'marketConfidenceDelta',
  'currencyStrengthDelta',
  'foreignReservesDelta',
  'gdpGrowthDelta',
  'governmentSeatsDelta',
  'emergencyDecreeDelta',
];

export function describeEffects(effects: ChoiceEffect): string {
  const described = DESCRIBED_EFFECTS.flatMap((key) => {
    const delta = effects[key] ?? 0;
    return delta === 0 ? [] : [`${translate(`effect.${key}`)} ${delta > 0 ? '+' : ''}${delta}`];
  });
  return described.join(' · ') || translate('effect.none');
}
