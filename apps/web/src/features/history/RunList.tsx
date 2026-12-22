import { useTranslation } from 'react-i18next';
import { CARD_REGISTRY } from '@republica/game-engine';
import { currentLocale, formatNumber } from '../../lib/locale.js';
import type { RunEventSummary, RunSummary } from '../../lib/runHistory.js';

const SHOWN_DECISIONS = 10;

function RunDecisions({ events }: { events: readonly RunEventSummary[] }) {
  const { t } = useTranslation();
  const decisions = events.slice(0, SHOWN_DECISIONS).flatMap(({ turn_number, card_id, choice_index }) => {
    const card = CARD_REGISTRY.get(card_id);
    const choice = card?.choices[choice_index];
    return card && choice ? [{ turn: turn_number, titleKey: card.titleKey, choiceKey: choice.textKey }] : [];
  });
  return (
    <div className="history-decisions">
      <h3>{t('history.keyDecisions')}</h3>
      <ol>
        {decisions.map(({ turn, titleKey, choiceKey }) => (
          <li key={turn}>
            <span>{t('game.turnNumber', { turn })}</span>
            <div>
              <strong>{t(choiceKey)}</strong>
              <p>{t(titleKey)}</p>
            </div>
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
