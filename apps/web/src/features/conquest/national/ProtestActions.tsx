import { useTranslation } from 'react-i18next';
import {
  NEGOTIATION,
  REPRESSION,
  backfireChance,
  crowdUnits,
  policesProvince,
  unrestLevel,
} from '@republica/game-engine';
import type { ConquestProvince, ConquestState, CrowdUnit } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { effectChips, nationChips } from '../labels.js';

function RepressAction({
  game,
  province,
  unit,
}: {
  game: ConquestState;
  province: ConquestProvince;
  unit: CrowdUnit;
}) {
  const { t } = useTranslation();
  const { effect, approval } = REPRESSION[unit];
  const risk = Math.round(backfireChance(game.player, unit, province.units?.[unit]) * 100);
  const chips = [
    ...effectChips(t, effect),
    ...(game.presidency ? nationChips(t, { approval }) : []),
    t('conquest.protest.risk', { chance: risk }),
  ];
  return (
    <ActionButton
      game={game}
      action={{ type: 'handle_protest', province: province.id, method: 'repress', unit }}
      tone="war"
    >
      {t('conquest.protest.repress')}: {t(`conquest.unit.${unit}`)}
      <small className="conquest-action-effects">{chips.join(' · ')}</small>
    </ActionButton>
  );
}

/** Talk or crack down with one of the forces the player leads: only where there is a protest and the player answers for the streets. */
export function ProtestActions({ game, province }: { game: ConquestState; province: ConquestProvince }) {
  const { t } = useTranslation();
  if (unrestLevel(province) === 'calm' || !policesProvince(game, province.id)) return null;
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
      {crowdUnits(game, province.id).map((unit) => (
        <RepressAction key={unit} game={game} province={province} unit={unit} />
      ))}
    </fieldset>
  );
}
