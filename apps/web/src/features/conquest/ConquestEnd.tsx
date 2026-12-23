import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { ConquestState, ConquestStatus } from '@republica/game-engine';
import { Modal } from '../../components/Modal.js';
import { RankSubmit } from './cloud/RankSubmit.js';
import { useRankableRecord } from './cloud/useRankableRecord.js';
import { useConquestStore } from './conquestStore.js';
import { officeName } from './labels.js';
import { Biography } from './trades/LifeStory.js';

/** Endings before the last turn; any other status means the game ran its course. */
const ENDINGS: ReadonlySet<ConquestStatus> = new Set(['dead', 'eliminated', 'emigrated']);

/** Closing screen for the end of the term, an assassination or a fallen resistance. */
export function ConquestEnd({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const abandon = useConquestStore((s) => s.abandon);
  const restartRef = useRef<HTMLButtonElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const canRank = useRankableRecord() !== null;
  const { status } = game.player;
  const lastOffice = [...game.log].reverse().find((entry) => entry.kind === 'election' && entry.won);
  return (
    <div className="conquest-backdrop">
      <Modal
        className="conquest-dialog conquest-end"
        aria-labelledby="conquest-end-title"
        initialFocusRef={canRank ? submitRef : restartRef}
      >
        <h2 id="conquest-end-title" className="conquest-dialog-title" data-status={status}>
          {t(`conquest.end.${ENDINGS.has(status) ? status : 'finished'}`)}
        </h2>
        <p className="conquest-end-score tabular-nums">{t('conquest.end.score', { score: game.score })}</p>
        <p className="conquest-muted">
          {game.household
            ? t(status === 'emigrated' ? 'conquest.voter.endLeft' : 'conquest.voter.endStayed')
            : t('conquest.end.office', {
                office: officeName(
                  t,
                  lastOffice?.kind === 'election' ? lastOffice.office : game.player.office,
                ),
              })}
        </p>
        <Biography game={game} />
        <RankSubmit submitRef={submitRef} />
        <div className="conquest-dialog-actions">
          <button type="button" className="conquest-button" onClick={() => navigate('/')}>
            {t('conquest.back')}
          </button>
          <button
            ref={restartRef}
            type="button"
            className="conquest-button"
            data-tone={canRank ? undefined : 'primary'}
            onClick={abandon}
          >
            {t('conquest.end.restart')}
          </button>
        </div>
      </Modal>
    </div>
  );
}
