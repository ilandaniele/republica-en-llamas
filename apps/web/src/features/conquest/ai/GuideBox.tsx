import { useEffect, useId, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { AiForm } from './AiForm.js';
import { AiLocked } from './AiLocked.js';
import { loadGoal, saveGoal } from './goalStorage.js';
import { actionName, guideActions } from './guideActions.js';
import { useAdvice, useAiStatus } from './useAi.js';
import './ai.css';

const MAX_GOAL = 200;

function OpenGuide({ game, leftToday }: { game: ConquestState; leftToday: number }) {
  const { t } = useTranslation();
  const { mutate, data, error, isPending } = useAdvice(game);
  const actions = useMemo(() => guideActions(game), [game]);
  const isStillUseful = !!data && !isPending && actions.includes(data.action);

  const advice = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isStillUseful) advice.current?.scrollIntoView?.({ block: 'nearest' });
  }, [isStillUseful, data]);

  const ask = (goal: string) => {
    saveGoal(game.seed, goal);
    mutate({ goal, actions });
  };

  return (
    <>
      <AiForm
        label={t('conquest.ai.guide.label')}
        placeholder={t('conquest.ai.guide.placeholder')}
        hint={t('conquest.ai.guide.hint')}
        submit={t('conquest.ai.guide.ask')}
        maxLength={MAX_GOAL}
        leftToday={leftToday}
        isPending={isPending}
        error={error}
        initialText={loadGoal(game.seed)}
        blocked={actions.length ? undefined : t('conquest.ai.guide.cardFirst')}
        onSend={ask}
      />
      <div role="status">
        {isStillUseful && (
          <div ref={advice} className="ai-advice">
            <p className="ai-pick">
              {t('conquest.ai.guide.pick', { action: actionName(t, game, data.action) })}
            </p>
            <p>{data.reason}</p>
          </div>
        )}
      </div>
    </>
  );
}

/** The player writes a goal and the AI says which of the things they can do now helps it most. */
export function GuideBox({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const titleId = useId();
  const status = useAiStatus();
  if (!status || !game.world || game.isOver) return null;
  return (
    <section className="ai-box" aria-labelledby={titleId}>
      <h3 id={titleId}>{t('conquest.ai.guide.title')}</h3>
      {status.entitled ? (
        <OpenGuide key={game.seed} game={game} leftToday={status.leftToday} />
      ) : (
        <AiLocked label={t('conquest.ai.guide.locked')} triggerPoint="guide" />
      )}
    </section>
  );
}
