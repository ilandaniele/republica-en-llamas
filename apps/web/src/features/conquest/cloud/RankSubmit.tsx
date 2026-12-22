import type { Ref } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { ConquestRecord } from '@republica/game-engine';
import { prefetchOnIntent } from '../../../app/routes.js';
import { ApiError } from '../../../lib/api.js';
import { useConquestStore } from '../conquestStore.js';
import { submitConquestRun } from './cloudApi.js';
import { useRankableRecord } from './useRankableRecord.js';

function rankErrorKey(error: Error): string {
  if (!(error instanceof ApiError) || error.status >= 500) return 'conquest.rank.failed';
  if (error.status === 429) return 'conquest.rank.rateLimited';
  return error.message === 'Run requires purchased access'
    ? 'conquest.rank.locked'
    : 'conquest.rank.rejected';
}

interface SubmitButtonProps {
  record: ConquestRecord;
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
          onClick={() => navigate(`/leaderboard?mode=conquest&start=${record.setup.startAs}`)}
          {...prefetchOnIntent('leaderboard')}
        >
          {t('conquest.rank.view')}
        </button>
      </div>
    );
  return (
    <div className="conquest-rank">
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

/** Sends a finished game to the ranking, or says why it cannot go. */
export function RankSubmit({ submitRef }: { submitRef: Ref<HTMLButtonElement> }) {
  const { t } = useTranslation();
  const rankable = useRankableRecord();
  const hasTicket = useConquestStore((s) => !!s.record?.ticketId);
  if (rankable) return <SubmitButton record={rankable} submitRef={submitRef} />;
  return <p className="conquest-muted">{t(hasTicket ? 'conquest.rank.signIn' : 'conquest.rank.unranked')}</p>;
}
