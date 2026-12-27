import { useTranslation } from 'react-i18next';
import type { ConquestRoomView } from '@republica/game-engine';
import { TurnBand } from '../TurnBand.js';
import type { Deal } from '../turnDeal.js';
import { TurnTimer } from './TurnTimer.js';

/** Heads a round's card with the turn, its place among the round's cards and the time left. */
export function RoundBand({
  room,
  who,
  ...deal
}: { room: ConquestRoomView; who?: string } & Pick<Deal, 'step' | 'total'>) {
  return (
    <TurnBand turn={room.match!.turn} deal={deal} {...(who && { who })}>
      <TurnTimer room={room} />
    </TurnBand>
  );
}

/** Puts a round's card off; it can be reopened until the turn ends. */
export function LaterButton({ onLater }: { onLater: () => void }) {
  const { t } = useTranslation();
  return (
    <button type="button" className="conquest-button" onClick={onLater}>
      {t('conquest.online.event.later')}
    </button>
  );
}
