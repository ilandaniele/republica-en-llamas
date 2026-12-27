import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONQUEST_TRADES,
  TRADES,
  TRADE_GROUPS,
  isTradeOfTheTime,
  startingRank,
  tradeChangeCost,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';

/** Twelve trades, one small group at a time, each with a line on what it is good at. */
export function TradePicker({ game, onDone }: { game: ConquestState; onDone: () => void }) {
  const { t } = useTranslation();
  const { path } = game.player;
  const [group, setGroup] = useState(path === 'none' ? TRADE_GROUPS[0]! : TRADES[path].group);
  const cost = tradeChangeCost(game);
  const trades = CONQUEST_TRADES.filter(
    (trade) => TRADES[trade].group === group && trade !== path && isTradeOfTheTime(game, trade),
  );
  return (
    <fieldset className="conquest-trade-picker">
      <legend className="conquest-panel-heading">{t('conquest.path.pick')}</legend>
      {path !== 'none' && <p className="conquest-muted">{t('conquest.path.changeCost', { ...cost })}</p>}
      <div className="conquest-trade-groups" role="group" aria-label={t('conquest.path.groups')}>
        {TRADE_GROUPS.map((id) => (
          <button
            key={id}
            type="button"
            className="conquest-button"
            aria-pressed={id === group}
            onClick={() => setGroup(id)}
          >
            {t(`conquest.path.group.${id}`)}
          </button>
        ))}
      </div>
      {trades.map((trade) => {
        const rank = startingRank(game, trade);
        return (
          <ActionButton key={trade} game={game} action={{ type: 'choose_path', path: trade }} onDone={onDone}>
            {t(`conquest.path.${trade}`)}
            <small className="conquest-action-effects">
              {t(`conquest.path.good.${trade}`)}
              {rank > 0 && ` ${t('conquest.path.startsAt', { rank })}`}
            </small>
          </ActionButton>
        );
      })}
    </fieldset>
  );
}
