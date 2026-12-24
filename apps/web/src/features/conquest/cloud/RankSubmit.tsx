import type { Ref } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { storyGroup } from '@republica/game-engine';
import { prefetchOnIntent } from '../../../app/routes.js';
import { ApiError } from '../../../lib/api.js';
import { useConquestStore } from '../conquestStore.js';
import { submitConquestRun } from './cloudApi.js';
import type { RankableRecord } from './cloudApi.js';
import { useRankableRecord } from './useRankableRecord.js';

function rankErrorKey(error: Error): string {
  if (!(error instanceof ApiError) || error.status >= 500) return 'conquest.rank.failed';
  if (error.status === 429) return 'conquest.rank.rateLimited';
  if (error.message === 'Outdated rules') return 'conquest.rank.outdated';
  return error.message === 'Run requires purchased access'
    ? 'conquest.rank.locked'
    : 'conquest.rank.rejected';
}

const boardPath = (record: RankableRecord): string =>
  'story' in record
    ? `/leaderboard?mode=conquest&group=${storyGroup(record.setup)}`
    : `/leaderboard?mode=forty&start=${record.setup.startAs}`;

interface SubmitButtonProps {
  record: RankableRecord;
  submitRef: Ref<HTMLButtonElement>;
}

function SubmitButton({ record, submitRef }: SubmitButtonProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: submitConquestRun,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leaderboard', 'conquest'] }),
  });
  if (isSuccess)
    return (
      <div className="conquest-rank">
        <p role="status">{t('conquest.rank.submitted')}</p>
        <button
          type="button"
          className="conquest-link"
          onClick={() => navigate(boardPath(record))}
          {...prefetchOnIntent('leaderboard')}
        >
          {t('conquest.rank.view')}
        </button>
      </div>
    );
  return (
    <div className="conquest-rank">
      {'full' in record && <p className="conquest-muted">{t('conquest.rank.full')}</p>}
      <button
        ref={submitRef}
        type="button"
        className="conquest-button conquest-rank-submit"
        data-tone="primary"
        disabled={isPending}
        onClick={() => mutate(record)}
      >
        {t(isPending ? 'conquest.rank.submitting' : 'conquest.rank.submit')}
      </button>
      {error && (
        <p role="alert" className="conquest-action-reason">
          {t(rankErrorKey(error))}
        </p>
      )}
    </div>
  );
}

function unrankedKey(record: RankableRecord | null, isWorld: boolean): string {
  if (!record) return isWorld ? 'conquest.rank.unranked' : 'conquest.rank.outdated';
  return record.ticketId ? 'conquest.rank.signIn' : 'conquest.rank.unranked';
}

/** Sends a finished game to the ranking, or says why it cannot go. */
export function RankSubmit({ submitRef }: { submitRef: Ref<HTMLButtonElement> }) {
  const { t } = useTranslation();
  const rankable = useRankableRecord();
  const record = useConquestStore((s) => s.record);
  const isWorld = useConquestStore((s) => !!s.game?.world);
  if (rankable) return <SubmitButton record={rankable} submitRef={submitRef} />;
  return <p className="conquest-muted">{t(unrankedKey(record, isWorld))}</p>;
}
