import { useTranslation } from 'react-i18next';
import { isRunawayEconomy, nationalEconomy } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { EconomyBills, EconomyTags, economyReadings } from './economyReadings.js';

/** The economy everyone lives in: prices, the dollar and jobs. */
export function EconomyStrip({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const economy = nationalEconomy(game);
  if (!economy) return null;
  return (
    <section className="conquest-economy" aria-labelledby="conquest-economy-title">
      <div className="conquest-economy-top">
        <h2 id="conquest-economy-title" className="conquest-panel-heading">
          {t('conquest.economy.title')}
        </h2>
        <EconomyTags economy={economy} isSiege={!!game.siege} />
      </div>
      <dl className="conquest-economy-stats">
        {economyReadings(t, economy).map(({ id, label, value, isAlert }) => (
          <div key={id} className="conquest-stat" data-alert={isAlert}>
            <dt>{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <EconomyBills bills={economy.bills} />
      {isRunawayEconomy(game) && (
        <p className="conquest-hud-warning" role="status">
          {t('conquest.economy.runaway')}
        </p>
      )}
    </section>
  );
}
