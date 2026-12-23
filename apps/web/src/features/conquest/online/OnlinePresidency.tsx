import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { defaultPresidentialDecision, findSeat } from '@republica/game-engine';
import type { ConquestRoomView, EventCard, GameState } from '@republica/game-engine';
import { useSidePanelLayout } from '../layout.js';
import { PresidentialCardModal } from '../presidency/PresidentialCardModal.js';
import { presidentialDecisionLabel } from './onlineLabels.js';
import { useOnlineStore } from './onlineStore.js';
import { LaterButton, RoundBand } from './RoundCard.js';

/**
 * Your classic presidential card for the round, like the event card: it opens once per round (after
 * the event card is answered), can be put off and reopened, and the answer can change until you end
 * the turn. No answer means the default.
 */
export function OnlinePresidency({ room }: { room: ConquestRoomView }) {
  const card = room.presidentialCard;
  const seat = findSeat(room.match!, room.you);
  const game = seat?.presidency?.game;
  const submitted = room.members.find((member) => member.seat === room.you)!.submitted;
  if (!card || !game || submitted || room.match!.isOver) return null;
  return <RoundDecision room={room} card={card} game={game} hasEvent={!!seat.event} />;
}

interface RoundDecisionProps {
  room: ConquestRoomView;
  card: EventCard;
  game: GameState;
  /** The round also deals an event card, answered before this one. */
  hasEvent: boolean;
}

function RoundDecision({ room, card, game, hasEvent }: RoundDecisionProps) {
  const { t } = useTranslation();
  const decidePresidential = useOnlineStore((s) => s.decidePresidential);
  const docked = useSidePanelLayout();
  const [opened, setOpen] = useState<boolean | null>(null);
  const eventPending = hasEvent && room.choice === null;
  const open = opened ?? (room.decision === null && !eventPending);
  const shown = room.decision ?? defaultPresidentialDecision(card);
  const cards = hasEvent ? 2 : 1;
  const dialog = open && (
    <PresidentialCardModal
      card={card}
      game={game}
      docked={docked}
      onDecide={(decision) => {
        decidePresidential(decision);
        setOpen(false);
      }}
      onEscape={() => setOpen(false)}
      header={<RoundBand room={room} step={cards} total={cards} />}
      footer={<LaterButton onLater={() => setOpen(false)} />}
    />
  );
  if (docked && dialog) return dialog;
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
      {dialog}
    </section>
  );
}
