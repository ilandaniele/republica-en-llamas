import type { CharacterGroup } from '@republica/game-engine';
import type { SceneName } from '../../components/scene/SceneBackdrop.js';

export type StoryRole = `story.${CharacterGroup}`;
export type ShortGame = 'president' | 'career' | 'eras' | 'daily' | 'debate';
export type HomeMode = StoryRole | ShortGame;

/** The game is one: the player only picks who to be. */
export const STORY_ROLES: Record<StoryRole, SceneName> = {
  'story.president': 'plaza',
  'story.figure': 'despacho',
  'story.civilian': 'barrio',
};

/** Short games played with cards alone. */
export const SHORT_GAMES: Record<ShortGame, SceneName> = {
  president: 'balcon',
  career: 'barrio',
  eras: 'mesa',
  daily: 'despacho',
  debate: 'estudio',
};

export const sceneOf = (mode: HomeMode): SceneName => ({ ...STORY_ROLES, ...SHORT_GAMES })[mode];

/** Which kind of character a role stands for; null in a short game. */
export const roleGroup = (mode: HomeMode) =>
  mode in STORY_ROLES ? (mode.replace('story.', '') as CharacterGroup) : null;

export function modeTexts(mode: HomeMode): { name: string; intro: string } {
  const group = roleGroup(mode);
  return group
    ? { name: `conquest.character.group.${group}`, intro: `conquest.character.groupHint.${group}` }
    : { name: `home.mode.${mode}.name`, intro: `home.mode.${mode}.intro` };
}
