import { characterOf } from '@republica/game-engine';
import type { ConquestState, SavedGame, ScenarioId } from '@republica/game-engine';
import { scenarioImage } from '../../../components/illustrations/event-scenes/scenarioImages.js';
import { politicianFor } from '../../../components/illustrations/portraits/portraits.js';

export type Played = Pick<ConquestState | SavedGame, 'character' | 'scenarioId'>;

/** The eras whose president has a portrait; the others go by a scene of their time. */
const ERA_POLITICIAN: Partial<Record<string, string>> = {
  kirchnerismo_boom: 'nestor',
  crisis_campo_2008: 'cristina',
  cepo_2011: 'cristina',
  cambiemos_2015: 'macri',
  corrida_2018: 'macri',
  libertad_avanza_2023: 'milei',
  conflicto_iran_2024: 'milei',
};

/** The picture of whoever the player chose to be; a president of the past goes by the era. */
export function faceImage({ character, scenarioId }: Played): string {
  if (character) {
    const isPresident = characterOf(character)?.group === 'president';
    return isPresident ? `portrait_${politicianFor(character)}_neutral` : `personaje_${character}`;
  }
  if (!scenarioId) return '';
  const politician = ERA_POLITICIAN[scenarioId];
  return politician ? `portrait_${politician}_neutral` : (scenarioImage(scenarioId as ScenarioId) ?? '');
}
