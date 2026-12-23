import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { defaultEventChoice, findSeat, isSeatActive, seatEventView } from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { EventCardDialog } from '../EventCardModal.js';
import { eventChoiceLabel, provinceName } from '../labels.js';
import { useSidePanelLayout } from '../layout.js';
import { useOnlineStore } from './onlineStore.js';
import { LaterButton, RoundBand } from './RoundCard.js';

/**
 * Your secret event card for the round: it opens once per round, can be put off and reopened,
 * and the answer can change until you end the turn. No answer means the default one.
 */
export function OnlineEvent({ room }: { room: ConquestRoomView }) {
  const { t } = useTranslation();
  const chooseEvent = useOnlineStore((s) => s.chooseEvent);
  const match = room.match!;
  const seat = findSeat(match, room.you)!;
  const submitted = room.members.find((member) => member.seat === room.you)!.submitted;
  const game = useMemo(() => seatEventView(match, room.you), [match, room.you]);
  const docked = useSidePanelLayout();
  const [open, setOpen] = useState(room.choice === null);
  if (!seat.event || !isSeatActive(seat) || submitted || match.isOver) return null;
  const fallback = defaultEventChoice(match, room.you);
  const title = t(`conquest.card.${seat.event.cardId}.title`, {
    province: provinceName(seat.event.province),
  });
  const card = open && (
    <EventCardDialog
      game={game}
      docked={docked}
      chosen={room.choice}
      onChoose={(choice) => {
        chooseEvent(choice);
        setOpen(false);
      }}
      onEscape={() => setOpen(false)}
      header={<RoundBand room={room} step={1} total={room.presidentialCard ? 2 : 1} />}
      footer={<LaterButton onLater={() => setOpen(false)} />}
    />
  );
  if (docked && card) return card;
  return (
    <section className="conquest-panel online-event" aria-labelledby="online-event-title">
      <h2 id="online-event-title" className="conquest-panel-heading">
        {t('conquest.online.event.title')}
      </h2>
      <p className="online-event-name">{title}</p>
      <p className="conquest-muted" data-chosen={room.choice !== null}>
        {room.choice === null
          ? t('conquest.online.event.default', { choice: eventChoiceLabel(t, game, fallback) })
          : t('conquest.online.event.chosen', { choice: eventChoiceLabel(t, game, room.choice) })}
      </p>
      <button type="button" className="conquest-button" onClick={() => setOpen(true)}>
        {room.choice === null ? t('conquest.online.event.answer') : t('conquest.online.event.change')}
      </button>
      {card}
    </section>
  );
}
