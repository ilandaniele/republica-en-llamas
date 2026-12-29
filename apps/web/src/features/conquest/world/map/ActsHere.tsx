import { useTranslation } from 'react-i18next';
import { ACTS, actOdds, actsOffered } from '@republica/game-engine';
import type { ActId, ConquestState } from '@republica/game-engine';
import { EffectChips } from '../../EffectChips.js';
import { effectMarks, plainMarks } from '../../labels.js';
import { jailChips } from '../jail.js';
import { OrderButton } from '../OrderButton.js';

function ActButton({ game, act }: { game: ConquestState; act: ActId }) {
  const { t } = useTranslation();
  const odds = actOdds(game, act);
  const { effect, jail } = ACTS[act];
  const { nation: _nation, ...own } = effect;
  const notes = [
    ...(odds === null ? [] : [t('conquest.world.ui.chance', { chance: Math.round(odds * 100) })]),
    ...(jail ? jailChips(t, jail) : []),
  ];
  return (
    <OrderButton game={game} action={{ type: 'act', act }}>
      <strong>{t(`conquest.world.act.${act}`)}</strong>
      <small>{t(`conquest.world.actHint.${act}`)}</small>
      <EffectChips marks={[...effectMarks(t, own), ...plainMarks(notes)]} />
    </OrderButton>
  );
}

/** What the player can do right where they stand. */
export function ActsHere({ game }: { game: ConquestState }) {
  return actsOffered(game).map((act) => <ActButton key={act} game={game} act={act} />);
}
