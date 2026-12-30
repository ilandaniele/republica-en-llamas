import { Icon } from '../../../components/Icon.js';
import { useGameImage } from '../../../hooks/useGameImage.js';
import { faceImage } from '../character/faces.js';
import type { Played } from '../character/faces.js';

/** Whoever the game is played with. */
export function GameFace({ game }: { game: Played }) {
  const url = useGameImage(faceImage(game));
  return (
    <span className="game-face">
      {url ? <img src={url} width={160} height={160} alt="" /> : <Icon name="person" />}
    </span>
  );
}
