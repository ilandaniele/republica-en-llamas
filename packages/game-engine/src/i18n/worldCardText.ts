import type { TextTree } from './conquestWorldNames.js';

/** A card of the living world: its title, what happens and the text of each answer. */
export const card = (title: string, body: string, option: Record<string, string> = {}): TextTree => ({
  title,
  body,
  option,
});

/** The end of something the player started, with the name it has while they wait for news. */
export const story = (
  name: string,
  title: string,
  body: string,
  option: Record<string, string>,
): TextTree => ({ story: name, title, body, option });
