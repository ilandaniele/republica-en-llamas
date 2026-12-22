import { DEBATE_CARDS } from '../debate.js';
import { drawCard } from '../events/index.js';
import { drawNextCard, retreatedLaw } from '../gameLoop.js';
import type { EventCard, GameState } from '../types.js';
import { createRng } from '../utils.js';

const CLASSIC_RACE: readonly string[] = [
  ...DEBATE_CARDS.map(({ id }) => id),
  'pol_election_campaign',
  'pol_election_result',
];

/**
 * The classic card of the turn. The classic campaign, debates and election night belong to a race the
 * map already decides, so in a long presidency the bill a consultation sent back, or an ordinary card,
 * takes their turns.
 */
export function drawNationalCard(game: GameState): EventCard {
  const card = drawNextCard(game);
  if (!CLASSIC_RACE.includes(card.id)) return card;
  const retreated = retreatedLaw(game);
  if (retreated) return retreated;
  const race = Object.fromEntries(CLASSIC_RACE.map((id) => [id, game.turn]));
  return drawCard(
    { ...game, cardCooldowns: { ...game.cardCooldowns, ...race } },
    createRng(game.seed + game.turn * 777),
  );
}
