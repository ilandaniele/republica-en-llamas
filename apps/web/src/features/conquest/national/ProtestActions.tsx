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
import { EffectChips } from '../EffectChips.js';
import { effectMarks, nationMarks, plainMarks } from '../labels.js';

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
  const marks = [
    ...effectMarks(t, effect),
    ...(game.presidency ? nationMarks(t, { approval }) : []),
    ...plainMarks([t('conquest.protest.risk', { chance: risk })]),
  ];
  return (
    <ActionButton
      game={game}
      action={{ type: 'handle_protest', province: province.id, method: 'repress', unit }}
      tone="war"
    >
      {t('conquest.protest.repress')}: {t(`conquest.unit.${unit}`)}
      <EffectChips marks={marks} />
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
        <EffectChips marks={effectMarks(t, NEGOTIATION)} />
      </ActionButton>
      {crowdUnits(game, province.id).map((unit) => (
        <RepressAction key={unit} game={game} province={province} unit={unit} />
      ))}
    </fieldset>
  );
}
