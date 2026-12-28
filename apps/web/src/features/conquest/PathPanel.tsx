import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ARREST_HEAT,
  MAX_PATH_RANK,
  botchChance,
  shiftOf,
  takesSpyCourse,
  workCost,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { EffectChips } from './EffectChips.js';
import { effectMarks, plainMarks } from './labels.js';
import { CapitalActions } from './national/CapitalActions.js';
import { LifeChapters } from './trades/LifeStory.js';
import { TradePicker } from './trades/TradePicker.js';
import { TradeStatus } from './trades/TradeStatus.js';

/** A shift of the player's trade: what it pays and what can go wrong. */
function WorkAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { path, rank } = game.player;
  const cost = workCost(game.player);
  const botch = Math.round(botchChance(game.player) * 100);
  const shift = shiftOf(game);
  const promotion = shift?.promotion && rank < MAX_PATH_RANK ? Math.round(shift.promotion * 100) : 0;
  const gains = [
    ...(shift ? effectMarks(t, { funds: shift.pay.funds ?? 0, renown: shift.pay.renown ?? 0 }) : []),
    ...plainMarks(promotion ? [t('conquest.path.promotion', { chance: promotion })] : []),
  ];
  return (
    <ActionButton game={game} action={{ type: 'work' }} {...(cost > 0 && { cost })}>
      {t(`conquest.action.work.${takesSpyCourse(game.player) ? 'spyCourse' : path}`)}
      <EffectChips marks={gains} />
      {botch > 0 && (
        <small className="conquest-action-effects">{t('conquest.path.botchRisk', { chance: botch })}</small>
      )}
    </ActionButton>
  );
}

/** The player's trade outside politics: its rank, police heat, the shift of work, the trade picker and the life so far. */
export function PathPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [changing, setChanging] = useState(false);
  const { path, rank, heat, office } = game.player;
  const { life } = game;
  const isSettling = !!life && game.turn < life.changeReadyAt;
  const picker = <TradePicker game={game} onDone={() => setChanging(false)} />;
  return (
    <div className="conquest-path">
      <p className="conquest-path-status">
        {(path !== 'none' || office === 'civilian') && (
          <span>
            {t('conquest.path.title')}: <strong>{t(`conquest.path.${path}`)}</strong>
          </span>
        )}
        {path !== 'none' && (
          <span className="conquest-tag">{t('conquest.path.rank', { rank, max: MAX_PATH_RANK })}</span>
        )}
        {heat > 0 && (
          <span className="conquest-path-heat" data-danger={heat >= ARREST_HEAT}>
            {t('conquest.path.heat', { heat })}
          </span>
        )}
      </p>
      {path !== 'none' && <p className="conquest-muted">{t(`conquest.path.good.${path}`)}</p>}
      {heat >= ARREST_HEAT && <p className="conquest-action-reason">{t('conquest.path.heatHigh')}</p>}
      {path !== 'none' && (
        <div className="conquest-path-actions">
          <WorkAction game={game} />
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
      {path === 'none' && office !== 'civilian' ? (
        <details className="conquest-measures">
          <summary className="conquest-button">{t('conquest.help.extraJob')}</summary>
          {picker}
        </details>
      ) : (
        (path === 'none' || changing) && picker
      )}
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
