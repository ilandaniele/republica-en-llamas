import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { answerCost, currentWorldCard, ownAnswerError, ownEffectFor } from '@republica/game-engine';
import type { ConquestState, WorldCard } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { useConquestStore } from '../conquestStore.js';
import { EffectChips } from '../EffectChips.js';
import { costMark, effectMarks, plainMarks } from '../labels.js';
import { cardNames } from '../world/worldLabels.js';
import { AiForm } from './AiForm.js';
import { AiLocked } from './AiLocked.js';
import { useAiStatus, useOwnAnswer } from './useAi.js';
import type { OwnAnswerVerdict } from './useAi.js';
import './ai.css';

const MAX_ANSWER = 280;
const MAX_CARD = 700;

/** What came of it; the game only moves once the player has read it. */
function Verdict({
  game,
  card,
  verdict,
}: {
  game: ConquestState;
  card: WorldCard;
  verdict: OwnAnswerVerdict;
}) {
  const { t } = useTranslation();
  const command = useConquestStore((s) => s.command);
  const effect = ownEffectFor(game, verdict.effect);
  const marks = effectMarks(t, effect);
  return (
    <div className="ai-verdict">
      <p className="ai-outcome" role="status">
        {verdict.outcome}
      </p>
      <EffectChips
        marks={[
          costMark(t, answerCost(card.id)),
          ...(marks.length ? marks : plainMarks([t('conquest.ai.own.noEffect')])),
        ]}
      />
      <button
        type="button"
        className="conquest-button"
        data-tone="primary"
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
        onClick={() => command({ type: 'own_answer', effect })}
      >
        {t('conquest.ai.own.accept')}
      </button>
    </div>
  );
}

function OpenAnswer({ game, card, leftToday }: { game: ConquestState; card: WorldCard; leftToday: number }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, data, error, isPending } = useOwnAnswer(game);
  if (data) return <Verdict game={game} card={card} verdict={data} />;
  if (!isOpen)
    return (
      <button type="button" className="ai-open" onClick={() => setIsOpen(true)}>
        <Icon name="pencil" />
        {t('conquest.ai.own.open')}
      </button>
    );
  const key = `conquest.world.card.${card.id}`;
  const names = cardNames(t, card);
  const story = `${t(`${key}.title`, names)}. ${t(`${key}.body`, names)}`.slice(0, MAX_CARD);
  return (
    <AiForm
      label={t('conquest.ai.own.label')}
      placeholder={t('conquest.ai.own.placeholder')}
      hint={t('conquest.ai.own.hint')}
      submit={t('conquest.ai.own.send')}
      maxLength={MAX_ANSWER}
      leftToday={leftToday}
      isPending={isPending}
      error={error}
      isFocused
      onSend={(text) => mutate({ cardId: card.id, card: story, text })}
    >
      <button type="button" className="ai-open" disabled={isPending} onClick={() => setIsOpen(false)}>
        {t('conquest.ai.own.back')}
      </button>
    </AiForm>
  );
}

/** Answering the card of the living world in one's own words, judged by the AI. */
export function OwnAnswer({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const status = useAiStatus();
  const card = currentWorldCard(game);
  if (!status || !card || ownAnswerError(game)) return null;
  return (
    <div className="ai-box">
      {status.entitled ? (
        <OpenAnswer
          key={`${game.turn}-${card.id}-${card.cell}`}
          game={game}
          card={card}
          leftToday={status.leftToday}
        />
      ) : (
        <AiLocked label={t('conquest.ai.own.locked')} triggerPoint="own_answer" />
      )}
    </div>
  );
}
