import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { CHAPTERS, CHAPTER_POINTS, CHAPTER_REWARD, currentChapter } from '@republica/game-engine';
import type { ChapterId, ConquestState, GoalId } from '@republica/game-engine';
import { Confetti } from '../../../components/Confetti.js';
import { Icon } from '../../../components/Icon.js';
import { Modal } from '../../../components/Modal.js';
import { useSoundCue } from '../../../hooks/useSounds.js';
import { useConquestStore } from '../conquestStore.js';
import { EffectChips } from '../EffectChips.js';
import { effectMarks } from '../labels.js';
import { goalText } from './campaignText.js';
import './campaign.css';

/** The end of a chapter: what was done, what it earned and what comes next. */
export function ChapterDialog({ game, chapter }: { game: ConquestState; chapter: ChapterId }) {
  const { t } = useTranslation();
  const celebrated = useConquestStore((s) => s.celebrated);
  const goButton = useRef<HTMLButtonElement>(null);
  useSoundCue('playVictoryTick');
  const next = currentChapter(game);
  const points = { text: t('conquest.saga.points', { points: CHAPTER_POINTS }), tone: 'good' as const };
  return (
    <div className="conquest-backdrop">
      <Confetti />
      <Modal
        className="conquest-dialog chapter-dialog"
        aria-labelledby="chapter-title"
        initialFocusRef={goButton}
        onEscape={celebrated}
      >
        <span className="chapter-seal" aria-hidden="true">
          <Icon name="medal" />
        </span>
        <h2 id="chapter-title" className="conquest-dialog-title">
          {t(`conquest.saga.chapter.${chapter}`)}
          <span>{t(next ? 'conquest.saga.chapterMet' : 'conquest.saga.finished')}</span>
        </h2>
        <ul className="chapter-goals">
          {Object.entries(CHAPTERS[chapter].goals).map(([id, target]) => (
            <li key={id}>
              <Icon name="check" />
              {goalText(t, { id: id as GoalId, target })}
            </li>
          ))}
        </ul>
        <p className="chapter-reward">
          {t('conquest.saga.reward')} <EffectChips marks={[...effectMarks(t, CHAPTER_REWARD), points]} />
        </p>
        {next ? (
          <section className="chapter-next">
            <h3>
              {t('conquest.saga.next')}: {t(`conquest.saga.chapter.${next}`)}
            </h3>
            <p>{t(`conquest.saga.story.${next}`)}</p>
          </section>
        ) : (
          <p>{t('conquest.saga.finishedText')}</p>
        )}
        <button
          ref={goButton}
          type="button"
          className="conquest-button"
          data-tone="primary"
          onClick={celebrated}
        >
          {t(next ? 'conquest.saga.go' : 'conquest.saga.keepOn')}
        </button>
      </Modal>
    </div>
  );
}
