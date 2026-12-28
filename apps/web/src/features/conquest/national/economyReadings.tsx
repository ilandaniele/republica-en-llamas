import { useTranslation } from 'react-i18next';
import type { ConquestEconomy } from '@republica/game-engine';
import type { Translate } from '../labels.js';

const HIGH_INFLATION = 60;
const HIGH_UNEMPLOYMENT = 15;
const DOLLAR_LEVELS = [
  { level: 'soaring', from: 75 },
  { level: 'uneasy', from: 50 },
  { level: 'calm', from: 0 },
] as const;

const dollarLevel = (dollar: number) => DOLLAR_LEVELS.find(({ from }) => dollar >= from)!.level;

/** Prices, the dollar and jobs as a person would say them. */
export function economyReadings(t: Translate, { inflation, dollar, unemployment }: ConquestEconomy) {
  const level = dollarLevel(dollar);
  return [
    { id: 'inflation', value: `${Math.round(inflation)}%`, isAlert: inflation > HIGH_INFLATION },
    { id: 'dollar', value: t(`conquest.economy.dollarLevel.${level}`), isAlert: level === 'soaring' },
    {
      id: 'unemployment',
      value: `${Math.round(unemployment)}%`,
      isAlert: unemployment > HIGH_UNEMPLOYMENT,
    },
  ].map((reading) => ({
    ...reading,
    id: reading.id as 'inflation' | 'dollar' | 'unemployment',
    label: t(`conquest.economy.${reading.id}`),
  }));
}

/** The exceptional rules in force. */
export function EconomyTags({ economy, isSiege }: { economy: ConquestEconomy; isSiege: boolean }) {
  const { t } = useTranslation();
  return (
    <>
      {economy.controls && <span className="conquest-tag">{t('conquest.economy.controls')}</span>}
      {isSiege && <span className="conquest-tag">{t('conquest.economy.siege')}</span>}
    </>
  );
}

export function EconomyBills({ bills }: Pick<ConquestEconomy, 'bills'>) {
  const { t } = useTranslation();
  if (!bills.length) return null;
  const list = bills
    .map(({ measure, due }) =>
      t('conquest.economy.bill', { measure: t(`conquest.measure.${measure}`), turn: due }),
    )
    .join(', ');
  return <p className="conquest-hud-line">{t('conquest.economy.bills', { list })}</p>;
}
