import { useTranslation } from 'react-i18next';
import { PUBLIC_DUTY, publicDutyError } from '@republica/game-engine';
import type { ConquestProvince, ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { effectChips } from './labels.js';

/** Peacetime service of soldiers and police officers, where they command or, to say what is missing, at home. */
export function DutyAction({ game, province }: { game: ConquestState; province: ConquestProvince }) {
  const { t } = useTranslation();
  const { path, home } = game.player;
  if (game.warMode || (path !== 'military' && path !== 'police')) return null;
  if (province.id !== home && publicDutyError(game, province.id)) return null;
  return (
    <ActionButton game={game} action={{ type: 'public_duty', province: province.id }}>
      {t(`conquest.duty.${path}`)}
      <small className="conquest-action-effects">{effectChips(t, PUBLIC_DUTY[path]).join(' · ')}</small>
    </ActionButton>
  );
}
