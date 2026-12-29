import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';

/** What a new game does to the one in progress: guests have a single one, and an account keeps several. */
export type ReplaceOutcome = 'kept' | 'erased' | 'unsaved';

interface Props {
  game: ConquestState;
  outcome: ReplaceOutcome;
  onKeep: () => void;
}

/** What happens to the game in progress, and the way back to it. */
export function ReplaceNotice({ game, outcome, onKeep }: Props) {
  const { t } = useTranslation();
  return (
    <section className="replace-notice" aria-labelledby="replace-title">
      <div>
        <h2 id="replace-title">
          {t('conquest.play.replace.title', { name: game.player.name, turn: game.turn })}
        </h2>
        <p role={outcome === 'unsaved' ? 'alert' : undefined}>{t(`conquest.play.replace.${outcome}`)}</p>
      </div>
      <button type="button" className="conquest-button" onClick={onKeep}>
        {t('conquest.play.replace.keep')}
      </button>
    </section>
  );
}
