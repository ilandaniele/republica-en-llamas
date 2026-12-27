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
import { ElectionLine } from '../../ConquestHud.js';
import { provinceName } from '../../labels.js';
import type { Translate } from '../../labels.js';
import { EconomyBills, EconomyTags, economyReadings } from '../../national/economyReadings.js';
import { GovernmentLine } from '../../politics/GovernmentLine.js';
import { OwnPresidency } from '../../presidency/OwnPresidency.js';
import { crimeText, isDangerous } from '../crime.js';
import './country.css';

interface Indicator {
  id: string;
  label: string;
  value: string;
  /** What the figure does to the player, in one sentence. */
  meaning: string;
  isAlert: boolean;
}

function economyIndicators(t: Translate, game: ConquestState): Indicator[] {
  const economy = nationalEconomy(game);
  if (!economy) return [];
  const loss = Math.round((1 - purchasingPower(game)) * 100);
  const meanings = {
    inflation: loss > 0 ? t('conquest.country.priceLoss', { loss }) : t('conquest.country.priceSafe'),
    dollar: t('conquest.country.dollar'),
    unemployment: t('conquest.country.unemployment'),
  };
  return economyReadings(t, economy).map((reading) => ({ ...reading, meaning: meanings[reading.id] }));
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
      meaning: brink ? t('conquest.country.brink', { count: brink }) : t('conquest.country.noBrink'),
      isAlert: brink > 0,
    },
    {
      id: 'crime',
      label: t('conquest.country.crime'),
      value: crimeText(t, country),
      meaning: t('conquest.crime.hint'),
      isAlert: isDangerous(country),
    },
    {
      id: 'crime-here',
      label: t('conquest.country.crimeIn', {
        province: provinceName(nearestProvince(game.world!.hero.cell)),
      }),
      value: crimeText(t, here),
      meaning:
        game.player.office === 'presidente'
          ? t('conquest.crime.safe')
          : t('conquest.crime.robbery', { chance }),
      isAlert: isDangerous(here),
    },
  ];
}

function Group({
  id,
  indicators = [],
  children,
}: {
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
          {indicators.map(({ id: key, label, value, meaning, isAlert }) => (
            <div key={key} data-alert={isAlert || undefined}>
              <dt>{label}</dt>
              <dd className="country-value">{value}</dd>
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
      <Group id="economy" indicators={economyIndicators(t, game)}>
        {economy && (
          <>
            <EconomyTags economy={economy} isSiege={!!game.siege} />
            <EconomyBills bills={economy.bills} />
          </>
        )}
        {isRunawayEconomy(game) && <p className="conquest-hud-warning">{t('conquest.economy.runaway')}</p>}
      </Group>
      <Group id="street" indicators={streetIndicators(t, game)} />
      <Group id="politics">
        <GovernmentLine game={game} />
        <ElectionLine game={game} />
        <OwnPresidency game={game} />
      </Group>
    </div>
  );
}
