import { useTranslation } from 'react-i18next';
import { MAX_SPENDING_DEFICIT, PRESIDENCY_GOOD_APPROVAL, presidencyFeedback } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { isUnpopular } from './approval.js';

interface Indicator {
  key: string;
  value: string;
  alert: boolean;
}

const round = (value: number) => Math.round(value);

function indicators(game: GameState): Indicator[] {
  const { political, economic, congress } = game;
  const seats = congress.governmentSeats + congress.oppositionSeats + congress.independentSeats;
  return [
    { key: 'approval', value: `${round(political.popularity)}%`, alert: isUnpopular(game) },
    { key: 'inflation', value: `${round(economic.inflation)}%`, alert: economic.inflation > 60 },
    { key: 'stability', value: `${round(political.socialStability)}`, alert: political.socialStability < 30 },
    { key: 'markets', value: `${round(economic.marketConfidence)}`, alert: economic.marketConfidence < 25 },
    {
      key: 'deficit',
      value: `${round(economic.publicDeficit)}`,
      alert: economic.publicDeficit >= MAX_SPENDING_DEFICIT,
    },
    { key: 'reserves', value: `${round(economic.foreignReserves)}`, alert: economic.foreignReserves < 15 },
    {
      key: 'congress',
      value: `${round((congress.governmentSeats / (seats || 1)) * 100)}%`,
      alert: congress.governmentSeats * 3 < seats,
    },
  ];
}

const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);
const toneOf = (value: number) => (value < 0 ? 'bad' : value > 0 ? 'good' : undefined);

/**
 * The classic national variables, compact, while the player governs the country. The solo game already
 * shows inflation in its economy strip, and passes the votes the economy is worth. Online, the president
 * the match opened with earns `flatPoints` whatever the approval.
 */
export function PresidencyStrip({
  game,
  showInflation = true,
  wallet,
  flatPoints,
}: {
  game: GameState;
  showInflation?: boolean;
  wallet?: number;
  flatPoints?: number | undefined;
}) {
  const { t } = useTranslation();
  const { supportDelta, bonus } = presidencyFeedback(game);
  const shown = indicators(game).filter(({ key }) => showInflation || key !== 'inflation');
  return (
    <section className="conquest-presidency" aria-labelledby="conquest-presidency-title">
      <h2 id="conquest-presidency-title" className="conquest-presidency-title">
        {t('conquest.presidency.title')}
      </h2>
      <dl className="conquest-presidency-stats">
        {shown.map(({ key, value, alert }) => (
          <div key={key} className="conquest-presidency-stat" data-alert={alert}>
            <dt>{t(`conquest.presidency.${key}`)}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="conquest-presidency-feedback">
        <span data-tone={toneOf(supportDelta)}>
          {t('conquest.presidency.support', { value: signed(supportDelta) })}
        </span>
        {wallet !== undefined && (
          <>
            {' · '}
            <span data-tone={toneOf(wallet)}>
              {t('conquest.presidency.wallet', { value: signed(wallet) })}
            </span>
          </>
        )}
        {' · '}
        {flatPoints
          ? t('conquest.presidency.flatPoints', { points: flatPoints })
          : bonus > 0
            ? t('conquest.presidency.bonus', { bonus })
            : t('conquest.presidency.noBonus', { threshold: PRESIDENCY_GOOD_APPROVAL })}
        {' · '}
        {t('conquest.presidency.risk')}
      </p>
    </section>
  );
}
