import type { SavedGame } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { CAST } from '../character/cast.js';
import { CastPortrait } from '../character/CastPortrait.js';

/** Whoever the game is played with. */
export function GameFace({ game }: { game: Pick<SavedGame, 'character' | 'scenarioId'> }) {
  const id = game.character ?? game.scenarioId;
  const member = CAST.find((candidate) => candidate.id === id);
  return (
    <span className="game-face">{member ? <CastPortrait member={member} /> : <Icon name="person" />}</span>
  );
}
