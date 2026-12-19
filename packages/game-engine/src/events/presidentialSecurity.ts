import type { Choice, ChoiceEffect, EventCard } from '../types.js';
import { SECURITY_CRITICAL, THREAT_WARNING_CARD_ID } from '../security.js';

const ATTACK_MIN_TURN = 8;

function choices(id: string, effects: ChoiceEffect[]): Choice[] {
  return effects.map((choiceEffects, index) => {
    const letter = String.fromCharCode(97 + index);
    return { id: `${id}_${letter}`, textKey: `event.${id}.choice_${letter}`, effects: choiceEffects };
  });
}

function card(
  id: string,
  fields: Omit<EventCard, 'id' | 'titleKey' | 'bodyKey' | 'choices'>,
  effects: ChoiceEffect[],
): EventCard {
  return {
    id,
    titleKey: `event.${id}.title`,
    bodyKey: `event.${id}.body`,
    choices: choices(id, effects),
    ...fields,
  };
}

const ATTACK_RESPONSES: ChoiceEffect[] = [
  { popularityDelta: 2 },
  { securityDelta: 10, popularityDelta: -1, deficitDelta: 1 },
  { securityDelta: 25, popularityDelta: -5, stabilityDelta: -2 },
];

function attack(id: string): EventCard {
  return card(
    id,
    { category: 'political', weight: 2, minTurn: ATTACK_MIN_TURN, isAttack: true, isExogenous: true },
    ATTACK_RESPONSES,
  );
}

export const PRESIDENTIAL_SECURITY_CARDS: EventCard[] = [
  card('sec_custodia', { category: 'political', weight: 3, minTurn: 3, repeatable: true, maxSecurity: 70 }, [
    { securityDelta: 20, deficitDelta: 3, popularityDelta: -3 },
    { securityDelta: 10, deficitDelta: 1, popularityDelta: -1 },
    { securityDelta: -5, popularityDelta: 3 },
  ]),
  card(
    'sec_gabinete_plan',
    { category: 'political', weight: 2, minTurn: 8, repeatable: true, maxSecurity: 60 },
    [
      { securityDelta: 15, deficitDelta: 2, stabilityDelta: 1 },
      { securityDelta: 12, mediaCredibilityDelta: -4 },
      {},
    ],
  ),
  card(
    THREAT_WARNING_CARD_ID,
    {
      category: 'political',
      weight: 10,
      minTurn: 5,
      repeatable: true,
      maxSecurity: SECURITY_CRITICAL,
      isExogenous: true,
    },
    [
      { securityDelta: 25, deficitDelta: 4, popularityDelta: -3 },
      { securityDelta: 12, popularityDelta: -5 },
      { popularityDelta: 2 },
    ],
  ),
  attack('sec_atentado_plaza'),
  attack('sec_atentado_planta'),
  attack('sec_atentado_cumbre'),
  attack('sec_atentado_caravana'),
];
