import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { defaultPresidentialDecision, findSeat } from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { PresidentialCardModal } from '../presidency/PresidentialCardModal.js';
import { presidentialDecisionLabel } from './onlineLabels.js';
import { useOnlineStore } from './onlineStore.js';
import { TurnTimer } from './TurnTimer.js';

/**
 * Your classic presidential card for the round, like the event card: it opens once per round (after
 * the event card is answered), can be put off and reopened, and the answer can change until you end
 * the turn. No answer means the default.
 */
export function OnlinePresidency({ room }: { room: ConquestRoomView }) {
  const { t } = useTranslation();
  const decidePresidential = useOnlineStore((s) => s.decidePresidential);
  const card = room.presidentialCard;
  const seat = findSeat(room.match!, room.you);
  const game = seat?.presidency?.game;
  const submitted = room.members.find((member) => member.seat === room.you)!.submitted;
  const [opened, setOpen] = useState<boolean | null>(null);
  const eventPending = !!seat?.event && room.choice === null;
  const open = opened ?? (room.decision === null && !eventPending);
  if (!card || !game || submitted || room.match!.isOver) return null;
  const shown = room.decision ?? defaultPresidentialDecision(card);
  const later = (
    <button type="button" className="conquest-button" onClick={() => setOpen(false)}>
      {t('conquest.online.event.later')}
    </button>
  );
  return (
    <section className="conquest-panel online-event" aria-labelledby="online-presidency-title">
      <h2 id="online-presidency-title" className="conquest-panel-heading">
        {t('conquest.online.presidency.title')}
      </h2>
      <p className="online-event-name">{t(card.titleKey)}</p>
      <p className="conquest-muted" data-chosen={room.decision !== null}>
        {t(room.decision ? 'conquest.online.presidency.chosen' : 'conquest.online.presidency.default', {
          choice: presidentialDecisionLabel(t, card, shown),
        })}
      </p>
      <button type="button" className="conquest-button" onClick={() => setOpen(true)}>
        {room.decision ? t('conquest.online.event.change') : t('conquest.online.event.answer')}
      </button>
      {open && (
        <PresidentialCardModal
          card={card}
          game={game}
          onDecide={(decision) => {
            decidePresidential(decision);
            setOpen(false);
          }}
          onEscape={() => setOpen(false)}
          header={<TurnTimer room={room} />}
          footer={later}
        />
      )}
    </section>
  );
}
