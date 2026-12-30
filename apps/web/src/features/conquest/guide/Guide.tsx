import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { useIsDesk } from '../layout.js';
import { useWorldStore } from '../world/worldStore.js';
import { GUIDE_STEPS, hasSeenGuide, useGuideStore } from './guideStore.js';
import './guide.css';

/** Walks a new player through one turn: it points at each part of the screen and waits for them to use it. */
export function Guide({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const isDesk = useIsDesk();
  const isDeckOpen = useWorldStore((s) => s.piece === 'hero') && isDesk;
  const { step, start, next, follow, close } = useGuideStore();
  useEffect(() => {
    if (game.turn === 1 && !hasSeenGuide()) start(game);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => follow(game), [follow, game]);
  if (!step) return null;
  const isLast = step === 'done';
  const text = step === 'actions' && !isDeckOpen ? 'open' : 'text';
  return (
    <aside className="guide" aria-label={t('conquest.play.guide.label')}>
      <div key={step} className="guide-card">
        <p className="guide-progress">
          {t('conquest.play.guide.progress', {
            step: GUIDE_STEPS.indexOf(step) + 1,
            total: GUIDE_STEPS.length,
          })}
        </p>
        <h2>{t(`conquest.play.guide.${step}.title`)}</h2>
        <p role="status">{t(`conquest.play.guide.${step}.${text}`)}</p>
        <div className="guide-buttons">
          {!isLast && (
            <button type="button" onClick={close}>
              {t('conquest.play.guide.skip')}
            </button>
          )}
          <button type="button" data-tone="primary" onClick={() => next(game)}>
            {t(`conquest.play.guide.${isLast ? 'finish' : 'next'}`)}
          </button>
        </div>
      </div>
    </aside>
  );
}
