import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';

/** The game in progress that a new one would erase, and the way back to it. */
export function ReplaceNotice({ game, onKeep }: { game: ConquestState; onKeep: () => void }) {
  const { t } = useTranslation();
  return (
    <section className="replace-notice" aria-labelledby="replace-title">
      <div>
        <h2 id="replace-title">
          {t('conquest.play.replace.title', { name: game.player.name, turn: game.turn })}
        </h2>
        <p>{t('conquest.play.replace.hint')}</p>
      </div>
      <button type="button" className="conquest-button" onClick={onKeep}>
        {t('conquest.play.replace.keep')}
      </button>
    </section>
  );
}
