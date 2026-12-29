import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  crimeAround,
  isRunawayEconomy,
  nationalCrime,
  nationalEconomy,
  nationalUnrest,
  nearestProvince,
  provincesOnTheBrink,
  purchasingPower,
  robberyChance,
  unrestLevel,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import type { IconName } from '../../../../components/Icon.js';
import { ElectionLine } from '../../ConquestHud.js';
import { provinceName } from '../../labels.js';
import type { Translate } from '../../labels.js';
import { EconomyBills, EconomyTags, economyReadings } from '../../national/economyReadings.js';
import { useConquestStore } from '../../conquestStore.js';
import { GovernmentLine } from '../../politics/GovernmentLine.js';
import { OwnPresidency } from '../../presidency/OwnPresidency.js';
import { Trend } from '../../Trend.js';
import { crimeText, isDangerous } from '../crime.js';
import './country.css';

interface Indicator {
  id: string;
  label: string;
  value: string;
  /** The figure itself, to tell which way it is going; higher is always worse. */
  reading: (game: ConquestState) => number | undefined;
  /** What the figure does to the player, in one sentence. */
  meaning: string;
  isAlert: boolean;
}

const INDICATOR_ICONS: Record<string, IconName> = {
  inflation: 'priceTag',
  dollar: 'dollar',
  unemployment: 'briefcase',
  unrest: 'fist',
  crime: 'siren',
  'crime-here': 'mapPin',
};

function economyIndicators(t: Translate, game: ConquestState): Indicator[] {
  const economy = nationalEconomy(game);
  if (!economy) return [];
  const loss = Math.round((1 - purchasingPower(game)) * 100);
  const meanings = {
    inflation: loss > 0 ? t('conquest.country.priceLoss', { loss }) : t('conquest.country.priceSafe'),
    dollar: t('conquest.country.dollar'),
    unemployment: t('conquest.country.unemployment'),
  };
  return economyReadings(t, economy).map((indicator) => ({
    ...indicator,
    meaning: meanings[indicator.id],
    reading: (state) => nationalEconomy(state)?.[indicator.id],
  }));
}

function streetIndicators(t: Translate, game: ConquestState): Indicator[] {
  const unrest = nationalUnrest(game);
  const brink = provincesOnTheBrink(game);
  const here = crimeAround(game);
  const country = nationalCrime(game);
  const chance = Math.round(robberyChance(game) * 100);
  return [
    {
      id: 'unrest',
      label: t('conquest.panel.unrest'),
      value: t(`conquest.unrest.${unrestLevel({ unrest })}`),
      reading: nationalUnrest,
      meaning: brink ? t('conquest.country.brink', { count: brink }) : t('conquest.country.noBrink'),
      isAlert: brink > 0,
    },
    {
      id: 'crime',
      label: t('conquest.country.crime'),
      value: crimeText(t, country),
      reading: nationalCrime,
      meaning: t('conquest.crime.hint'),
      isAlert: isDangerous(country),
    },
    {
      id: 'crime-here',
      label: t('conquest.country.crimeIn', {
        province: provinceName(nearestProvince(game.world!.hero.cell)),
      }),
      value: crimeText(t, here),
      reading: crimeAround,
      meaning:
        game.player.office === 'presidente'
          ? t('conquest.crime.safe')
          : t('conquest.crime.robbery', { chance }),
      isAlert: isDangerous(here),
    },
  ];
}

function IndicatorTrend({ game, reading }: { game: ConquestState } & Pick<Indicator, 'reading'>) {
  const lastTurn = useConquestStore((s) => s.lastTurn);
  const now = reading(game);
  const before = lastTurn ? reading(lastTurn) : undefined;
  if (now === undefined || before === undefined) return null;
  return <Trend change={Math.round(now) - Math.round(before)} isWorseUp />;
}

function Group({
  game,
  id,
  indicators = [],
  children,
}: {
  game: ConquestState;
  id: 'politics' | 'economy' | 'street';
  indicators?: Indicator[];
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <section aria-labelledby={`country-${id}`}>
      <h3 id={`country-${id}`}>{t(`conquest.country.${id}`)}</h3>
      {indicators.length > 0 && (
        <dl className="country-indicators">
          {indicators.map(({ id: key, label, value, reading, meaning, isAlert }) => (
            <div key={key} data-alert={isAlert || undefined}>
              <dt>
                <Icon name={INDICATOR_ICONS[key]!} />
                {label}
              </dt>
              <dd className="country-value">
                {value}
                <IndicatorTrend game={game} reading={reading} />
              </dd>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </section>
  );
}

/** How the country is doing: who governs, the economy and the street, each figure with what it means. */
export function CountryTab({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const economy = nationalEconomy(game);
  return (
    <div className="country-tab">
      <Group game={game} id="economy" indicators={economyIndicators(t, game)}>
        {economy && (
          <>
            <EconomyTags economy={economy} isSiege={!!game.siege} />
            <EconomyBills bills={economy.bills} />
          </>
        )}
        {isRunawayEconomy(game) && <p className="conquest-hud-warning">{t('conquest.economy.runaway')}</p>}
      </Group>
      <Group game={game} id="street" indicators={streetIndicators(t, game)} />
      <Group game={game} id="politics">
        <GovernmentLine game={game} />
        <ElectionLine game={game} />
        <OwnPresidency game={game} />
      </Group>
    </div>
  );
}
