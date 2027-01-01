import { useTranslation } from 'react-i18next';
import { livesAbroad } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { nationName } from '../worldLabels.js';
import { ClosedBorder, LifeFacts } from './LifeFacts.js';

/** The countries next door where somebody already knows the player. */
export function LivesAbroad({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const lives = livesAbroad(game);
  if (!lives.length) return null;
  return (
    <section aria-labelledby="self-abroad">
      <h3 id="self-abroad">{t('conquest.abroad.lives')}</h3>
      <ul className="abroad-lives">
        {lives.map(([nation]) => (
          <li key={nation}>
            <h4>{nationName(nation)}</h4>
            <LifeFacts game={game} nation={nation} />
            <ClosedBorder game={game} nation={nation} />
          </li>
        ))}
      </ul>
    </section>
  );
}
