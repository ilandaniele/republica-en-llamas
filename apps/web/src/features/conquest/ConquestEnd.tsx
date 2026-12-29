import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { campaignChapters, campaignProgress, provinceCrime } from '@republica/game-engine';
import type { ConquestState, ConquestStatus } from '@republica/game-engine';
import { Modal } from '../../components/Modal.js';
import { RankSubmit } from './cloud/RankSubmit.js';
import { useRankableRecord } from './cloud/useRankableRecord.js';
import { useConquestStore } from './conquestStore.js';
import { officeName, provinceName } from './labels.js';
import { Biography } from './trades/LifeStory.js';
import { fateIn } from './world/atom/readings.js';
import { crimeText, murderIn } from './world/crime.js';
import { useWorldStore } from './world/worldStore.js';

/** Endings before the last turn; any other status means the game ran its course. */
const ENDINGS: ReadonlySet<ConquestStatus> = new Set(['dead', 'eliminated', 'emigrated']);

function endingKey(game: ConquestState): string {
  const { status } = game.player;
  const fate = fateIn(game);
  if (fate) return `conquest.atom.end.${fate.news}`;
  if (murderIn(game)) return 'conquest.crime.murdered';
  if (ENDINGS.has(status)) return `conquest.end.${status}`;
  return game.turnLimit === undefined ? 'conquest.crime.retired' : 'conquest.end.finished';
}

/** Where a robbery ended the story, and how dangerous the place was. */
function MurderLine({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const province = murderIn(game)?.province;
  if (!province) return null;
  const value = crimeText(t, provinceCrime(game, province));
  return <p>{t('conquest.crime.murderedHint', { province: provinceName(province), value })}</p>;
}

/** Where the bomb, the ash or the winter ended the story. */
function FateLine({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const fate = fateIn(game);
  if (!fate?.province) return null;
  return <p>{t(`conquest.atom.endHint.${fate.news}`, { province: provinceName(fate.province) })}</p>;
}

/** Closing screen for the end of the term, an assassination or a fallen resistance. */
export function ConquestEnd({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const abandon = useConquestStore((s) => s.abandon);
  const restartRef = useRef<HTMLButtonElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const canRank = useRankableRecord() !== null;
  const closeDrawer = useWorldStore((s) => s.open);
  useEffect(() => closeDrawer(null), [closeDrawer]);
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
          {t(endingKey(game))}
        </h2>
        <MurderLine game={game} />
        <FateLine game={game} />
        <p className="conquest-end-score tabular-nums">{t('conquest.end.score', { score: game.score })}</p>
        {game.turnLimit === undefined && (
          <p className="conquest-muted">{t('conquest.crime.lasted', { count: game.turn })}</p>
        )}
        {game.world && (
          <p className="conquest-muted">
            {t('conquest.saga.reached', {
              done: campaignProgress(game).chapter,
              total: campaignChapters(game).length,
            })}
          </p>
        )}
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
