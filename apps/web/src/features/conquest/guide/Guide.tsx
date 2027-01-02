import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { turnActions } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { useIsDesk } from '../layout.js';
import { useWorldStore } from '../world/worldStore.js';
import { GUIDE_STEPS, hasSeenGuide, useGuideStore } from './guideStore.js';
import { placeBeside } from './placement.js';
import type { Placement } from './placement.js';
import { useTarget } from './useTarget.js';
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
  const card = useRef<HTMLDivElement>(null);
  const { target, isHidden } = useTarget(step);
  const [place, setPlace] = useState<Placement | null>(null);
  const text = step === 'actions' && !isDeckOpen ? 'open' : 'text';
  useLayoutEffect(() => {
    const size = card.current && { width: card.current.offsetWidth, height: card.current.offsetHeight };
    const screen = { width: window.innerWidth, height: window.innerHeight };
    setPlace(target && size ? placeBeside(target, size, screen) : null);
  }, [target, step, text, isHidden]);
  if (!step || isHidden) return null;
  const isLast = step === 'done';
  const spot = place && {
    left: place.left,
    top: place.top,
    '--arrow': `${place.arrow}px`,
  };
  return createPortal(
    <aside className="guide" aria-label={t('conquest.play.guide.label')}>
      {target && <div className="guide-ring" style={{ ...target }} aria-hidden="true" />}
      <div
        key={step}
        ref={card}
        className="guide-card"
        data-side={place?.side}
        style={(spot ?? undefined) as CSSProperties | undefined}
      >
        <p className="guide-progress">
          {t('conquest.play.guide.progress', {
            step: GUIDE_STEPS.indexOf(step) + 1,
            total: GUIDE_STEPS.length,
          })}
        </p>
        <h2>{t(`conquest.play.guide.${step}.title`)}</h2>
        <p role="status">{t(`conquest.play.guide.${step}.${text}`, { count: turnActions(game) })}</p>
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
    </aside>,
    document.body,
  );
}
