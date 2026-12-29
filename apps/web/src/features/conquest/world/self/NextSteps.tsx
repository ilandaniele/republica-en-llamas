import { useTranslation } from 'react-i18next';
import { AREAS, actError, hasSayIn, suitsPlayer } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { OrderButton } from '../OrderButton.js';

/** Parts of the game still closed to the player, with the way into each one. */
function LockedAreas({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const locked = AREAS.filter((area) => area !== 'atom' && !hasSayIn(game, area));
  if (!locked.length) return null;
  return (
    <details className="conquest-measures">
      <summary className="conquest-button">{t('conquest.world.area.title')}</summary>
      <ul className="self-locked">
        {locked.map((area) => (
          <li key={area}>
            <strong>{t(`conquest.world.area.name.${area}`)}</strong>
            <span>{t(`conquest.world.area.how.${area}`)}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Leaving the legal life is always possible, but nobody is pushed to it from the map. */
function LeaveTheLaw({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (suitsPlayer(game, 'go_underground')) return null;
  const error = actError(game, 'go_underground');
  if (error && error !== 'no_action_points') return null;
  return (
    <details className="conquest-measures">
      <summary className="conquest-button">{t('conquest.world.area.outlaw')}</summary>
      <p className="self-hint">{t('conquest.world.actHint.go_underground')}</p>
      <OrderButton game={game} action={{ type: 'act', act: 'go_underground' }} tone="war">
        {t('conquest.world.act.go_underground')}
      </OrderButton>
    </details>
  );
}

export function NextSteps({ game }: { game: ConquestState }) {
  return (
    <>
      <LockedAreas game={game} />
      <LeaveTheLaw game={game} />
    </>
  );
}
