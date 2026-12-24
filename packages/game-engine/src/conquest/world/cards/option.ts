import type { ConquestEventChoice } from '../../types.js';
import type { WorldOption } from './types.js';

/** An answer in its shortest form: what it is called, what it shows and what else it does. */
export const option = (
  id: string,
  effect?: ConquestEventChoice,
  apply?: WorldOption['apply'],
): WorldOption => ({
  id,
  ...(effect && { effect }),
  ...(apply && { apply }),
});

/** The same answer, with news some turns later. */
export const leads = (answer: WorldOption, card: string, turns: number): WorldOption => ({
  ...answer,
  leadsTo: { card, turns },
});
