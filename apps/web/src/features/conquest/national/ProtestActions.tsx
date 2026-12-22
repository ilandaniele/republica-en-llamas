import { useTranslation } from 'react-i18next';
import {
  NEGOTIATION,
  REPRESSION,
  REPRESSION_APPROVAL,
  backfireChance,
  policesProvince,
  unrestLevel,
} from '@republica/game-engine';
import type { ConquestProvince, ConquestState } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { effectChips, nationChips } from '../labels.js';

/** Talk or crack down: only where there is a protest and the player answers for the streets. */
export function ProtestActions({ game, province }: { game: ConquestState; province: ConquestProvince }) {
  const { t } = useTranslation();
  if (unrestLevel(province) === 'calm' || !policesProvince(game, province.id)) return null;
  const risk = Math.round(backfireChance(game.player) * 100);
  const repressionChips = [
    ...effectChips(t, REPRESSION),
    ...(game.presidency ? nationChips(t, { approval: REPRESSION_APPROVAL }) : []),
    t('conquest.protest.risk', { chance: risk }),
  ];
  return (
    <fieldset className="conquest-protest">
      <legend>{t('conquest.protest.title')}</legend>
      <ActionButton
        game={game}
        action={{ type: 'handle_protest', province: province.id, method: 'negotiate' }}
      >
        {t('conquest.protest.negotiate')}
        <small className="conquest-action-effects">{effectChips(t, NEGOTIATION).join(' · ')}</small>
      </ActionButton>
      <ActionButton
        game={game}
        action={{ type: 'handle_protest', province: province.id, method: 'repress' }}
        tone="war"
      >
        {t('conquest.protest.repress')}
        <small className="conquest-action-effects">{repressionChips.join(' · ')}</small>
      </ActionButton>
    </fieldset>
  );
}
