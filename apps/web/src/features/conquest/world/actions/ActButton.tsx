import { useTranslation } from 'react-i18next';
import { ACTS, actOdds, nationHere } from '@republica/game-engine';
import type { ActId, ConquestState } from '@republica/game-engine';
import { EffectChips } from '../../EffectChips.js';
import { effectMarks, plainMarks } from '../../labels.js';
import { abroadChips } from '../abroad/abroadText.js';
import { jailChips } from '../jail.js';
import { OrderButton } from '../OrderButton.js';
import { ACT_LOOKS } from './actionGroups.js';

/** Something to do right where the player stands: its picture, what it gives and how likely it is. */
export function ActButton({ game, act }: { game: ConquestState; act: ActId }) {
  const { t } = useTranslation();
  const odds = actOdds(game, act);
  const { effect, jail, abroad } = ACTS[act];
  const nation = nationHere(game);
  const { nation: _ties, ...own } = effect;
  const notes = [
    ...(odds === null ? [] : [t('conquest.world.ui.chance', { chance: Math.round(odds * 100) })]),
    ...(jail ? jailChips(t, jail) : []),
    ...(abroad && nation ? abroadChips(t, game, nation, abroad) : []),
  ];
  return (
    <OrderButton game={game} action={{ type: 'act', act }} icon={ACT_LOOKS[act].icon}>
      <strong>{t(`conquest.world.act.${act}`)}</strong>
      <small>{t(`conquest.world.actHint.${act}`)}</small>
      <EffectChips marks={[...effectMarks(t, own), ...plainMarks(notes)]} />
    </OrderButton>
  );
}
