import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { chronicleText } from './chronicle.js';

const VISIBLE_ENTRIES = 6;

/** Latest news first: elections, battles, events and changes of power. */
export function ConquestLog({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const entries = game.log.slice(-VISIBLE_ENTRIES).reverse();
  return (
    <section className="conquest-log" aria-labelledby="conquest-log-title">
      <h2 id="conquest-log-title" className="conquest-panel-heading">
        {t('conquest.log.title')}
      </h2>
      {entries.length ? (
        <ol aria-live="polite">
          {entries.map((entry, index) => (
            <li key={game.log.length - index} data-kind={entry.kind}>
              {chronicleText(t, entry, game)}
            </li>
          ))}
        </ol>
      ) : (
        <p className="conquest-muted">{t('conquest.log.empty')}</p>
      )}
    </section>
  );
}
