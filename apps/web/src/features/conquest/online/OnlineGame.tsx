import { useMemo, useState } from 'react';
import { MATCH_ACTIONS_PER_ROUND, commandedBy, holdsPresidency, seatView } from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { BackLink } from '../BackLink.js';
import { ConquestHud } from '../ConquestHud.js';
import { MapLegend } from '../MapLegend.js';
import { ConquestMap } from '../map/ConquestMap.js';
import { PresidencyStrip } from '../presidency/PresidencyStrip.js';
import { LeaveRoomButton } from './LeaveRoomButton.js';
import { OnlineEnd } from './OnlineEnd.js';
import { OnlineEvent } from './OnlineEvent.js';
import { OnlineLog } from './OnlineLog.js';
import { OnlineNotice } from './OnlineNotice.js';
import { OnlinePresidency } from './OnlinePresidency.js';
import { armyColors } from './onlineLabels.js';
import { PlanPanel } from './PlanPanel.js';
import { SeatList } from './SeatList.js';
import { TurnTimer } from './TurnTimer.js';

/** The shared board seen from your seat: solo HUD and map, plus rivals, the turn plan and the timer. */
export function OnlineGame({ room }: { room: ConquestRoomView }) {
  const match = room.match!;
  const game = useMemo(
    () => seatView(match, room.you, MATCH_ACTIONS_PER_ROUND - room.plan.length),
    [match, room.you, room.plan.length],
  );
  const commanded = useMemo(() => commandedBy(match, room.you), [match, room.you]);
  const armies = useMemo(() => armyColors(match), [match]);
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
      {game.presidency && holdsPresidency(game) && <PresidencyStrip game={game.presidency.game} />}
      <div className="conquest-layout">
        <div className="conquest-map-column">
          <ConquestMap
            game={game}
            selected={selected}
            onSelect={setSelected}
            commanded={commanded}
            armyColors={armies}
          />
          <MapLegend game={game} />
        </div>
        <div className="conquest-side">
          <OnlineEvent key={match.turn} room={room} />
          <OnlinePresidency key={`presidency-${match.turn}`} room={room} />
          <PlanPanel room={room} game={game} selected={selected} commanded={commanded} />
          <SeatList room={room} />
          <OnlineLog room={room} game={game} />
        </div>
      </div>
      {match.isOver && <OnlineEnd room={room} />}
    </div>
  );
}
