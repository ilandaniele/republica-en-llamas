import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { ConquestState, OwnEffect } from '@republica/game-engine';
import { useAuth } from '../../../hooks/useAuth.js';
import { ApiError, apiGet, apiSend, isOfflineMode } from '../../../lib/api.js';
import type { Translate } from '../labels.js';

export interface AiStatus {
  available: boolean;
  entitled: boolean;
  leftToday: number;
}

export interface OwnAnswerVerdict {
  outcome: string;
  effect: OwnEffect;
}

export interface Advice {
  action: string;
  reason: string;
}

const STATUS_KEY = 'ai-status';

export const aiStatusQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: [STATUS_KEY, userId],
    queryFn: () => apiGet<AiStatus>('ai/status'),
    enabled: !isOfflineMode,
    staleTime: 5 * 60 * 1000,
  });

/** What the player can ask of the AI today, or null when the game has none. */
export function useAiStatus(): AiStatus | null {
  const { user } = useAuth();
  const { data } = useQuery(aiStatusQuery(user?.id));
  return data?.available ? data : null;
}

/** The little the AI needs to know about the game. */
const situationOf = ({ turn, player }: ConquestState) => ({
  turn,
  funds: player.funds,
  renown: player.renown,
  security: player.security,
  heat: player.heat,
  office: player.office,
  trade: player.path,
  party: player.party ?? 'none',
});

function useAiCall<TBody extends object, TAnswer>(path: 'answer' | 'advice', game: ConquestState) {
  const client = useQueryClient();
  const { i18n } = useTranslation();
  const language = i18n.language === 'en' ? 'en' : 'es';
  return useMutation({
    mutationFn: (body: TBody) =>
      apiSend<TAnswer>(`ai/${path}`, { ...body, language, state: situationOf(game) }),
    onSettled: () => client.invalidateQueries({ queryKey: [STATUS_KEY] }),
  });
}

export const useOwnAnswer = (game: ConquestState) =>
  useAiCall<{ cardId: string; card: string; text: string }, OwnAnswerVerdict>('answer', game);

export const useAdvice = (game: ConquestState) =>
  useAiCall<{ goal: string; actions: string[] }, Advice>('advice', game);

/** What went wrong and what to do about it. */
export function aiErrorText(t: Translate, error: unknown): string {
  if (!(error instanceof ApiError)) return t('conquest.ai.error.failed');
  if (error.message === 'ai_out_of_calls') return t('conquest.ai.error.outOfCalls');
  if (error.status === 429) return t('conquest.ai.error.tooFast');
  const isLocked = error.status === 401 || error.status === 403;
  return t(`conquest.ai.error.${isLocked ? 'locked' : 'failed'}`);
}
