import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameOverReason, GameState } from '@republica/game-engine';
import { usePersistentToggle } from '../../hooks/usePersistentToggle.js';
import { Icon } from '../Icon.js';
import { plazaImage } from './getPlazaPicture.js';
import { getSceneMood } from './getSceneMood.js';
import './plazaView.css';

const PlazaModel = lazy(() => import('./CasaRosadaScene.js').then((m) => ({ default: m.CasaRosadaScene })));

interface Props {
  state: GameState;
  outcome?: GameOverReason;
}

function PlazaPicture({ state, outcome }: Props) {
  const { t } = useTranslation();
  const mood = getSceneMood(state, outcome);
  const label = t(mood.labelKey);
  return (
    <figure>
      <img src={plazaImage(mood)} alt={`Casa Rosada: ${label}`} width={1080} height={608} decoding="async" />
      <figcaption>{label}</figcaption>
    </figure>
  );
}

/** Plaza de Mayo as the country feels it this turn or the day the government ended: a picture, or a moving model. */
export function PlazaView(props: Props) {
  const { t } = useTranslation();
  const [showsModel, toggleModel] = usePersistentToggle('plazaModel', false);
  const picture = <PlazaPicture {...props} />;
  return (
    <div className="plaza-view">
      {showsModel ? (
        <Suspense fallback={picture}>
          <PlazaModel {...props} />
        </Suspense>
      ) : (
        picture
      )}
      <button type="button" className="plaza-switch" onClick={toggleModel}>
        <Icon name="building" />
        {t(showsModel ? 'casaRosada.showPicture' : 'casaRosada.showModel')}
      </button>
    </div>
  );
}

/** The same view, large and dim behind the game. */
export function PlazaBackdrop({ state }: { state: GameState }) {
  return <img src={plazaImage(getSceneMood(state))} alt="" className="plaza-backdrop" decoding="async" />;
}
