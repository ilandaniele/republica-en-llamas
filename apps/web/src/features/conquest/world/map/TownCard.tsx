import { useTranslation } from 'react-i18next';
import { cityAt, governorOf, mayorOf, provinceCrime, unrestLevel } from '@republica/game-engine';
import type { City, ConquestState } from '@republica/game-engine';
import type { MapPiece } from '../../../../components/country-map/world/mapWorld.js';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { provinceName } from '../../labels.js';
import { useIsDesk } from '../../layout.js';
import { Officials } from '../../politics/Officials.js';
import { crimeText, isDangerous } from '../crime.js';
import { showProvince } from '../showProvince.js';
import { showOnMap, useWorldStore } from '../worldStore.js';
import { PlaceHead } from './PlaceHead.js';
import './townCard.css';

const TROUBLED = ['riot', 'revolt'];

function TownFacts({ game, city }: { game: ConquestState; city: City }) {
  const { t } = useTranslation();
  const province = game.provinces[city.province]!;
  const level = unrestLevel(province);
  const crime = provinceCrime(game, city.province);
  const isCapital = city.id === city.province;
  return (
    <dl className="town-facts">
      <div data-danger={TROUBLED.includes(level) || undefined}>
        <dt>{t('conquest.panel.unrest')}</dt>
        <dd>
          {t('conquest.help.scale', {
            level: t(`conquest.unrest.${level}`),
            value: Math.round(province.unrest),
          })}
        </dd>
      </div>
      <div data-danger={isDangerous(crime) || undefined}>
        <dt>{t('conquest.crime.title')}</dt>
        <dd>{crimeText(t, Math.round(crime))}</dd>
      </div>
      {isCapital && province.troops > 0 && (
        <div>
          <dt>{t('conquest.panel.troops')}</dt>
          <dd>
            {t('conquest.play.town.troops', {
              count: province.troops,
              force: t(`conquest.force.${province.force}`),
            })}
          </dd>
        </div>
      )}
    </dl>
  );
}

/** Whoever stands in the town, each one a tap away. */
function TownGuests({ pieces }: { pieces: readonly MapPiece[] }) {
  const { t } = useTranslation();
  const pick = useWorldStore((s) => s.pick);
  if (!pieces.length) return null;
  return (
    <ul className="town-guests" aria-label={t('conquest.play.town.here')}>
      {pieces.map(({ id, look, name, isEnemy }) => (
        <li key={id}>
          <button type="button" className="conquest-button" onClick={() => pick(id)}>
            <UnitIcon kind={look} size={22} />
            {isEnemy ? t('conquest.play.enemy', { name }) : name}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The town the player touched: who runs it, how it is, who is there and the way to it. */
export function TownCard({
  game,
  cell,
  pieces,
}: {
  game: ConquestState;
  cell: number;
  pieces: readonly MapPiece[];
}) {
  const { t } = useTranslation();
  const isDesk = useIsDesk();
  const visitTown = useWorldStore((s) => s.visitTown);
  const city = cityAt(cell)!;
  const { hero, cards } = game.world!;
  const place = provinceName(city.province);
  const mayor = mayorOf(game, city);
  const governor = governorOf(game, city.province);
  const canGo = hero.cell !== cell && !cards.length && !game.isOver;
  return (
    <>
      <PlaceHead
        icon="building"
        name={city.name}
        detail={mayor && city.id === city.province ? t('conquest.play.town.capital', { place }) : place}
        closeLabel={t('conquest.play.town.close')}
        onClose={() => visitTown(null)}
      />
      <Officials game={game} officials={mayor ? [mayor, governor] : [governor]} />
      <TownFacts game={game} city={city} />
      <TownGuests pieces={pieces.filter((piece) => piece.cell === cell)} />
      <div className="town-buttons">
        <button type="button" className="conquest-button" onClick={() => showProvince(city.province, isDesk)}>
          {t('conquest.play.town.province')}
        </button>
        {canGo && (
          <button
            type="button"
            className="conquest-button"
            data-tone="primary"
            onClick={() => showOnMap('hero', cell, cell)}
          >
            {t('conquest.play.town.go')}
          </button>
        )}
      </div>
    </>
  );
}
