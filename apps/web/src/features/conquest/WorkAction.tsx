import { useTranslation } from 'react-i18next';
import { MAX_PATH_RANK, botchChance, shiftOf, takesSpyCourse, workCost } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { EffectChips } from './EffectChips.js';
import { effectMarks, plainMarks } from './labels.js';

/** A shift of the player's trade: what it pays and what can go wrong. */
export function WorkAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { path, rank } = game.player;
  const cost = workCost(game.player);
  const botch = Math.round(botchChance(game.player) * 100);
  const shift = shiftOf(game);
  const promotion = shift?.promotion && rank < MAX_PATH_RANK ? Math.round(shift.promotion * 100) : 0;
  const gains = [
    ...(shift ? effectMarks(t, { funds: shift.pay.funds ?? 0, renown: shift.pay.renown ?? 0 }) : []),
    ...plainMarks(promotion ? [t('conquest.path.promotion', { chance: promotion })] : []),
  ];
  return (
    <ActionButton game={game} action={{ type: 'work' }} icon="briefcase" {...(cost > 0 && { cost })}>
      <strong>{t(`conquest.action.work.${takesSpyCourse(game.player) ? 'spyCourse' : path}`)}</strong>
      <EffectChips marks={gains} />
      {botch > 0 && (
        <small className="conquest-action-effects">{t('conquest.path.botchRisk', { chance: botch })}</small>
      )}
    </ActionButton>
  );
}
