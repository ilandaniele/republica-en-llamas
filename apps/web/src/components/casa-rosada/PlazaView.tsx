import { useTranslation } from 'react-i18next';
import type { GameOverReason, GameState } from '@republica/game-engine';
import { plazaImage } from './getPlazaPicture.js';
import { getSceneMood } from './getSceneMood.js';
import './plazaView.css';

/** Plaza de Mayo as the country feels it this turn, or on the day the government ended. */
export function PlazaView({ state, outcome }: { state: GameState; outcome?: GameOverReason }) {
  const { t } = useTranslation();
  const mood = getSceneMood(state, outcome);
  const label = t(mood.labelKey);
  return (
    <figure className="plaza-view">
      <img src={plazaImage(mood)} alt={`Casa Rosada: ${label}`} width={1080} height={608} decoding="async" />
      <figcaption>{label}</figcaption>
    </figure>
  );
}

/** The same view, large and dim behind the game. */
export function PlazaBackdrop({ state }: { state: GameState }) {
  return <img src={plazaImage(getSceneMood(state))} alt="" className="plaza-backdrop" decoding="async" />;
}
