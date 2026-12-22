import { useTranslation } from 'react-i18next';
import { isRunawayEconomy, nationalEconomy, purchasingPower } from '@republica/game-engine';
import type { ConquestEconomy, ConquestState } from '@republica/game-engine';

function Bills({ bills }: Pick<ConquestEconomy, 'bills'>) {
  const { t } = useTranslation();
  if (!bills.length) return null;
  const list = bills
    .map(({ measure, due }) =>
      t('conquest.economy.bill', { measure: t(`conquest.measure.${measure}`), turn: due }),
    )
    .join(', ');
  return <p className="conquest-hud-line">{t('conquest.economy.bills', { list })}</p>;
}

/** The economy everyone lives in: prices, the dollar, jobs and what the player's money is worth. */
export function EconomyStrip({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const economy = nationalEconomy(game);
  if (!economy) return null;
  const power = purchasingPower(game);
  const stats = [
    { key: 'inflation', value: `${Math.round(economy.inflation)}%`, alert: economy.inflation > 60 },
    { key: 'dollar', value: `${Math.round(economy.dollar)}/100`, alert: economy.dollar > 75 },
    { key: 'unemployment', value: `${Math.round(economy.unemployment)}%`, alert: economy.unemployment > 15 },
    { key: 'power', value: `${Math.round(power * 100)}%`, alert: power < 0.85 },
  ];
  return (
    <section className="conquest-economy" aria-labelledby="conquest-economy-title">
      <div className="conquest-economy-top">
        <h2 id="conquest-economy-title" className="conquest-panel-heading">
          {t('conquest.economy.title')}
        </h2>
        {economy.controls && <span className="conquest-tag">{t('conquest.economy.controls')}</span>}
        {game.siege && <span className="conquest-tag">{t('conquest.economy.siege')}</span>}
      </div>
      <dl className="conquest-economy-stats">
        {stats.map(({ key, value, alert }) => (
          <div key={key} className="conquest-stat" data-alert={alert}>
            <dt>{t(`conquest.economy.${key}`)}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Bills bills={economy.bills} />
      {isRunawayEconomy(game) && (
        <p className="conquest-hud-warning" role="status">
          {t('conquest.economy.runaway')}
        </p>
      )}
    </section>
  );
}
