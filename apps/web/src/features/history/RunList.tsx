import { useTranslation } from 'react-i18next';
import { CARD_REGISTRY } from '@republica/game-engine';
import { currentLocale, formatNumber } from '../../lib/locale.js';
import type { RunEventSummary, RunSummary } from '../../lib/runHistory.js';

const SHOWN_DECISIONS = 10;

function RunDecisions({ events }: { events: readonly RunEventSummary[] }) {
  const { t } = useTranslation();
  const decisions = events.slice(0, SHOWN_DECISIONS).flatMap(({ turn_number, card_id, choice_index }) => {
    const card = CARD_REGISTRY.get(card_id);
    return card ? [{ turn: turn_number, titleKey: card.titleKey, choice: choice_index }] : [];
  });
  return (
    <div className="history-decisions">
      <h3>{t('history.keyDecisions')}</h3>
      <ol>
        {decisions.map(({ turn, titleKey, choice }) => (
          <li key={turn}>
            <span>{t('game.turnNumber', { turn })}</span>
            <span>
              {t('history.choice', { event: t(titleKey), option: String.fromCharCode(65 + choice) })}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function RunRow({ run }: { run: RunSummary }) {
  const { t } = useTranslation();
  const ending = run.game_over_reason ? t(`gameover.${run.game_over_reason}.label`) : t('history.inProgress');
  return (
    <li>
      <details>
        <summary data-win={run.is_win}>
          <span className="history-run">
            <strong>{ending}</strong>
            <span>
              {t('history.run', {
                difficulty: t(`difficulty.${run.difficulty}.label`),
                turn: run.turns_survived,
              })}
            </span>
            <time dateTime={run.created_at}>
              {new Date(run.created_at).toLocaleDateString(currentLocale())}
            </time>
          </span>
          <span className="history-score">{formatNumber(run.score)}</span>
        </summary>
        <RunDecisions events={run.run_events ?? []} />
      </details>
    </li>
  );
}

export function RunList({ runs }: { runs: readonly RunSummary[] }) {
  return (
    <ul className="history-runs">
      {runs.map((run) => (
        <RunRow key={run.id} run={run} />
      ))}
    </ul>
  );
}
