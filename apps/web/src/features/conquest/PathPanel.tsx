import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ARREST_HEAT,
  CONQUEST_TRADES,
  MAX_PATH_RANK,
  botchChance,
  takesSpyCourse,
  workCost,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { CapitalActions } from './national/CapitalActions.js';

function PathPicker({ game, onDone }: { game: ConquestState; onDone: () => void }) {
  const { t } = useTranslation();
  return (
    <fieldset className="conquest-path-picker">
      <legend className="conquest-panel-heading">{t('conquest.path.pick')}</legend>
      {CONQUEST_TRADES.filter((trade) => trade !== game.player.path).map((trade) => (
        <ActionButton key={trade} game={game} action={{ type: 'choose_path', path: trade }} onDone={onDone}>
          {t(`conquest.path.${trade}`)}
        </ActionButton>
      ))}
    </fieldset>
  );
}

/** The player's trade outside politics: its rank, police heat, the shift of work and the trade picker. */
export function PathPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [changing, setChanging] = useState(false);
  const { path, rank, heat } = game.player;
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
          <button
            type="button"
            className="conquest-button"
            aria-expanded={changing}
            onClick={() => setChanging((open) => !open)}
          >
            {t('conquest.path.change')}
          </button>
        </div>
      )}
      <CapitalActions game={game} />
      {(path === 'none' || changing) && <PathPicker game={game} onDone={() => setChanging(false)} />}
    </div>
  );
}
