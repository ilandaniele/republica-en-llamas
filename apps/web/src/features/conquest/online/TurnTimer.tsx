import { useTranslation } from 'react-i18next';
import type { ConquestRoomView } from '@republica/game-engine';
import { useOnlineStore } from './onlineStore.js';
import { formatSeconds, useCountdown } from './useCountdown.js';

/** Time left in the round, on the server's clock; turns red in the last 15 seconds. */
export function TurnTimer({ room }: { room: ConquestRoomView }) {
  const { t } = useTranslation();
  const clockOffset = useOnlineStore((s) => s.clockOffset);
  const seconds = useCountdown(room.deadline, clockOffset);
  if (seconds === null) return null;
  return (
    <p className="online-timer tabular-nums" data-urgent={seconds <= 15}>
      {t('conquest.online.timer', { time: formatSeconds(seconds) })}
    </p>
  );
}
