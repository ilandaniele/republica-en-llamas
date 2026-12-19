import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MATCH_ACTIONS_PER_ROUND, seatView } from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { BackLink } from '../BackLink.js';
import { ConquestHud } from '../ConquestHud.js';
import { MapLegend } from '../MapLegend.js';
import { ConquestMap } from '../map/ConquestMap.js';
import { LeaveRoomButton } from './LeaveRoomButton.js';
import { OnlineEnd } from './OnlineEnd.js';
import { OnlineLog } from './OnlineLog.js';
import { OnlineNotice } from './OnlineNotice.js';
import { useOnlineStore } from './onlineStore.js';
import { PlanPanel } from './PlanPanel.js';
import { SeatList } from './SeatList.js';
import { formatSeconds, useCountdown } from './useCountdown.js';

function TurnTimer({ room }: { room: ConquestRoomView }) {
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

/** The shared board seen from your seat: solo HUD and map, plus rivals, the turn plan and the timer. */
export function OnlineGame({ room }: { room: ConquestRoomView }) {
  const match = room.match!;
  const game = useMemo(
    () => seatView(match, room.you, MATCH_ACTIONS_PER_ROUND - room.plan.length),
    [match, room.you, room.plan.length],
  );
  const [selected, setSelected] = useState<string | null>(game.player.home);
  return (
    <div className="conquest-screen">
      <div className="conquest-topbar">
        <BackLink />
        <TurnTimer room={room} />
        <LeaveRoomButton />
      </div>
      <OnlineNotice game={game} />
      <ConquestHud game={game} />
      <div className="conquest-layout">
        <div className="conquest-map-column">
          <ConquestMap game={game} selected={selected} onSelect={setSelected} />
          <MapLegend game={game} />
        </div>
        <div className="conquest-side">
          <PlanPanel room={room} game={game} selected={selected} />
          <SeatList room={room} />
          <OnlineLog room={room} game={game} />
        </div>
      </div>
      {match.isOver && <OnlineEnd room={room} />}
    </div>
  );
}
