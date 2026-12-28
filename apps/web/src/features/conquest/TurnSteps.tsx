import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../components/Icon.js';
import { SettledCards } from './SettledCards.js';
import type { Deal } from './turnDeal.js';
import { answeredCards } from './turnDeal.js';
import './turnSteps.css';

type StepState = 'done' | 'now' | 'later';

function Step({ state, title, children }: { state: StepState; title: string; children?: ReactNode }) {
  return (
    <li data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
      <span className="turn-step-mark" aria-hidden="true">
        {state === 'done' && <Icon name="check" />}
      </span>
      <div>
        <strong>{title}</strong>
        {children}
      </div>
    </li>
  );
}

/** What this turn still asks for, in order: its cards, the actions left and closing it. */
export function TurnSteps({ game, deal }: { game: ConquestState; deal: Deal | null }) {
  const { t } = useTranslation();
  if (game.isOver) return null;
  const { actionPoints } = game;
  const canAct = !deal && actionPoints > 0;
  return (
    <section className="conquest-panel turn-steps" aria-labelledby="turn-steps-title">
      <h2 id="turn-steps-title" className="side-title">
        {t('conquest.help.yourTurn')}
      </h2>
      <ol>
        <Step
          state={deal ? 'now' : 'done'}
          title={
            deal
              ? t('conquest.help.step.cards')
              : t('conquest.help.step.cardsDone', { count: answeredCards(game) })
          }
        >
          {deal ? <p>{t('conquest.help.step.cardsHint')}</p> : <SettledCards game={game} />}
        </Step>
        <Step
          state={canAct ? 'now' : actionPoints ? 'later' : 'done'}
          title={t(actionPoints ? 'conquest.help.step.act' : 'conquest.help.step.actDone')}
        >
          {actionPoints > 0 && <p>{t('conquest.help.step.actHint', { count: actionPoints })}</p>}
        </Step>
        <Step state={!deal && !actionPoints ? 'now' : 'later'} title={t('conquest.help.step.end')}>
          <p>{t('conquest.help.step.endHint')}</p>
        </Step>
      </ol>
    </section>
  );
}
