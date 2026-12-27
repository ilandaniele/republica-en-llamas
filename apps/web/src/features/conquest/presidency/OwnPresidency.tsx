import { economicVote } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { PresidencyStrip } from './PresidencyStrip.js';

/** The national variables of the player's own government, with the votes its economy is worth. */
export function OwnPresidency({ game }: { game: ConquestState }) {
  if (!game.presidency) return null;
  return (
    <PresidencyStrip
      game={game.presidency.game}
      showInflation={false}
      wallet={Math.round(economicVote(game, game.player.party!))}
    />
  );
}
