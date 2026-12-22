import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ARREST_HEAT, MAX_PATH_RANK, botchChance, takesSpyCourse, workCost } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { CapitalActions } from './national/CapitalActions.js';
import { LifeChapters } from './trades/LifeStory.js';
import { TradePicker } from './trades/TradePicker.js';
import { TradeStatus } from './trades/TradeStatus.js';

/** The player's trade outside politics: its rank, police heat, the shift of work, the trade picker and the life so far. */
export function PathPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [changing, setChanging] = useState(false);
  const { path, rank, heat } = game.player;
  const { life } = game;
  const isSettling = !!life && game.turn < life.changeReadyAt;
  const cost = workCost(game.player);
  const botch = Math.round(botchChance(game.player) * 100);
  const workKey = takesSpyCourse(game.player) ? 'spyCourse' : path;
  return (
    <div className="conquest-path">
      <p className="conquest-path-status">
        <span>
          {t('conquest.path.title')}: <strong>{t(`conquest.path.${path}`)}</strong>
        </span>
        {path !== 'none' && (
          <span className="conquest-tag">{t('conquest.path.rank', { rank, max: MAX_PATH_RANK })}</span>
        )}
        {heat > 0 && (
          <span className="conquest-path-heat" data-danger={heat >= ARREST_HEAT}>
            {t('conquest.path.heat', { heat })}
          </span>
        )}
      </p>
      {heat >= ARREST_HEAT && <p className="conquest-action-reason">{t('conquest.path.heatHigh')}</p>}
      {path !== 'none' && (
        <div className="conquest-path-actions">
          <ActionButton game={game} action={{ type: 'work' }} {...(cost > 0 && { cost })}>
            {t(`conquest.action.work.${workKey}`)}
            {botch > 0 && (
              <small className="conquest-action-effects">
                {t('conquest.path.botchRisk', { chance: botch })}
              </small>
            )}
          </ActionButton>
          {isSettling ? (
            <p className="conquest-muted">{t('conquest.path.changeWait', { turn: life.changeReadyAt })}</p>
          ) : (
            <button
              type="button"
              className="conquest-button"
              aria-expanded={changing}
              onClick={() => setChanging((open) => !open)}
            >
              {t('conquest.path.change')}
            </button>
          )}
        </div>
      )}
      <TradeStatus game={game} />
      <CapitalActions game={game} />
      {(path === 'none' || changing) && <TradePicker game={game} onDone={() => setChanging(false)} />}
      {!!life?.chapters.length && (
        <details className="conquest-measures conquest-life-details">
          <summary className="conquest-panel-heading">{t('conquest.life.title')}</summary>
          <LifeChapters game={game} />
          {life.convicted && <p className="conquest-muted">{t('conquest.life.record')}</p>}
        </details>
      )}
    </div>
  );
}
