import { useTranslation } from 'react-i18next';
import {
  crimeAround,
  isRunawayEconomy,
  nationHere,
  nationalEconomy,
  nearestProvince,
  robberyChance,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ElectionLine } from '../ConquestHud.js';
import type { HudItem } from '../help/helpItems.js';
import { provinceName } from '../labels.js';
import { EconomyBills, EconomyTags } from '../national/economyReadings.js';
import { GovernmentLine } from '../politics/GovernmentLine.js';
import { OwnPresidency } from '../presidency/OwnPresidency.js';
import { crimeText } from './crime.js';
import { nationName } from './worldLabels.js';
import './countryDetails.css';

function PriceDetails({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const economy = nationalEconomy(game);
  return (
    <>
      {isRunawayEconomy(game) && <p className="conquest-hud-warning">{t('conquest.economy.runaway')}</p>}
      {economy && <EconomyTags economy={economy} isSiege={!!game.siege} />}
      {economy && <EconomyBills bills={economy.bills} />}
    </>
  );
}

function CrimeDetails({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const nation = nationHere(game);
  if (nation) return <p>{t('conquest.abroad.noCrime', { nation: nationName(nation) })}</p>;
  const province = provinceName(nearestProvince(game.world!.hero.cell));
  const chance = Math.round(robberyChance(game) * 100);
  return (
    <p>
      <strong>
        {t('conquest.country.crimeIn', { province })}: {crimeText(t, crimeAround(game))}.
      </strong>{' '}
      {game.player.office === 'presidente'
        ? t('conquest.crime.safe')
        : t('conquest.crime.robbery', { chance })}
    </p>
  );
}

/** What stands behind a figure of the country: the bills, the street where the player is or who governs. */
export function CountryDetails({ game, item }: { game: ConquestState; item: HudItem }) {
  switch (item) {
    case 'inflation':
      return <PriceDetails game={game} />;
    case 'crime':
      return <CrimeDetails game={game} />;
    case 'approval':
      return <OwnPresidency game={game} />;
    case 'elections':
      return (
        <>
          <GovernmentLine game={game} />
          <ElectionLine game={game} />
        </>
      );
    default:
      return null;
  }
}
