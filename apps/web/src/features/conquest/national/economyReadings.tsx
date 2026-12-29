import { useTranslation } from 'react-i18next';
import type { ConquestEconomy } from '@republica/game-engine';
import type { Translate } from '../labels.js';

const INFLATION = { uneasy: 25, high: 60 };
const UNEMPLOYMENT = { uneasy: 9, high: 15 };
const DOLLAR_LEVELS = [
  { level: 'soaring', from: 75 },
  { level: 'uneasy', from: 50 },
  { level: 'calm', from: 0 },
] as const;

/** How worrying a figure is: the colour that goes with its words. */
export type Tone = 'good' | 'warn' | 'bad';

const DOLLAR_TONES = { calm: 'good', uneasy: 'warn', soaring: 'bad' } as const;

const toneOf = (value: number, { uneasy, high }: { uneasy: number; high: number }): Tone => {
  if (value > high) return 'bad';
  return value > uneasy ? 'warn' : 'good';
};

const dollarLevel = (dollar: number) => DOLLAR_LEVELS.find(({ from }) => dollar >= from)!.level;

/** Prices, the dollar and jobs as a person would say them. */
export function economyReadings(t: Translate, { inflation, dollar, unemployment }: ConquestEconomy) {
  const level = dollarLevel(dollar);
  const readings: { id: 'inflation' | 'dollar' | 'unemployment'; value: string; tone: Tone }[] = [
    { id: 'inflation', value: `${Math.round(inflation)}%`, tone: toneOf(inflation, INFLATION) },
    { id: 'dollar', value: t(`conquest.economy.dollarLevel.${level}`), tone: DOLLAR_TONES[level] },
    { id: 'unemployment', value: `${Math.round(unemployment)}%`, tone: toneOf(unemployment, UNEMPLOYMENT) },
  ];
  return readings.map((reading) => ({
    ...reading,
    isAlert: reading.tone === 'bad',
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
