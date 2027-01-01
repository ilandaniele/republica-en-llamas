import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { ActionDots } from './world/actions/ActionDots.js';
import './answerBudget.css';

/** How many actions are left to answer with, or that this card takes none. */
export function AnswerBudget({ game, isForced }: { game: ConquestState; isForced: boolean }) {
  const { t } = useTranslation();
  if (isForced) return <p className="answer-budget">{t('conquest.play.answer.forced')}</p>;
  return (
    <p className="answer-budget">
      {t(game.actionPoints ? 'conquest.play.answer.budget' : 'conquest.play.answer.spent')}
      <ActionDots game={game} />
    </p>
  );
}
