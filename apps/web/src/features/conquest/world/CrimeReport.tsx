import { useTranslation } from 'react-i18next';
import { crimeAround, nationalCrime, nearestProvince, robberyChance } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { provinceName } from '../labels.js';
import { crimeText, isDangerous } from './crime.js';

/** How dangerous the street is, here and in the whole country, and what that means for the player. */
export function CrimeReport({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (!game.world) return null;
  const here = crimeAround(game);
  const country = nationalCrime(game);
  const chance = Math.round(robberyChance(game) * 100);
  const readings = [
    {
      label: t('conquest.crime.here', { province: provinceName(nearestProvince(game.world.hero.cell)) }),
      value: here,
    },
    { label: t('conquest.crime.national'), value: country },
  ];
  return (
    <section className="conquest-economy" aria-labelledby="conquest-crime-title">
      <h2 id="conquest-crime-title" className="conquest-panel-heading">
        {t('conquest.crime.title')}
      </h2>
      <dl className="conquest-economy-stats">
        {readings.map(({ label, value }) => (
          <div key={label} className="conquest-stat" data-alert={isDangerous(value)}>
            <dt>{label}</dt>
            <dd className="tabular-nums">{crimeText(t, value)}</dd>
          </div>
        ))}
      </dl>
      <p className="conquest-hud-line">
        {game.player.office === 'presidente'
          ? t('conquest.crime.safe')
          : t('conquest.crime.robbery', { chance })}
      </p>
      <p className="conquest-muted">{t('conquest.crime.hint')}</p>
    </section>
  );
}
