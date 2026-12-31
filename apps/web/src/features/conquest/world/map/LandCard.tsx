import { useTranslation } from 'react-i18next';
import { governorOf, unrestLevel } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { useConquestStore } from '../../conquestStore.js';
import { provinceName } from '../../labels.js';
import { Officials } from '../../politics/Officials.js';
import { showProvince } from '../showProvince.js';
import { PlaceHead } from './PlaceHead.js';
import './townCard.css';

/** On a phone, the province the player touched in a few words, with the way to the rest. */
export function LandCard({ game, id }: { game: ConquestState; id: string }) {
  const { t } = useTranslation();
  const select = useConquestStore((s) => s.select);
  return (
    <>
      <PlaceHead
        icon="mapPin"
        name={provinceName(id)}
        detail={t(`conquest.unrest.${unrestLevel(game.provinces[id]!)}`)}
        closeLabel={t('conquest.panel.close')}
        onClose={() => select(null)}
      />
      <Officials game={game} officials={[governorOf(game, id)]} />
      <div className="town-buttons">
        <button type="button" className="conquest-button" onClick={() => showProvince(id, false)}>
          {t('conquest.play.town.province')}
        </button>
      </div>
    </>
  );
}
