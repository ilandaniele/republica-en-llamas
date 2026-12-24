import { useTranslation } from 'react-i18next';
import { currentWorldCard } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { provinceName } from './labels.js';
import { cellName } from './world/worldLabels.js';

/** Announces over the map that a turn starts and where its card happens, then fades by itself. */
export function TurnBanner({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const worldCard = currentWorldCard(game);
  const place = worldCard
    ? cellName(t, worldCard.cell)
    : game.pendingEvent && provinceName(game.pendingEvent.province);
  return (
    <p className="conquest-turn-banner" aria-hidden="true">
      <strong>{t('conquest.deal.turn', { turn: game.turn })}</strong>
      <span>{place ? t('conquest.deal.place', { place }) : t('conquest.deal.nation')}</span>
    </p>
  );
}
