import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  INCUMBENT_POINTS,
  MATCH_ACTIONS_PER_ROUND,
  commandedBy,
  findSeat,
  holdsPresidency,
  presidentSeat,
  seatView,
} from '@republica/game-engine';
import type { ConquestRoomView } from '@republica/game-engine';
import { ActionBar } from '../ActionBar.js';
import { BackLink } from '../BackLink.js';
import { ConquestHud } from '../ConquestHud.js';
import { MapLegend } from '../../../components/country-map/MapLegend.js';
import { ProvincePanel } from '../ProvincePanel.js';
import { ConquestPlayContext } from '../conquestPlay.js';
import { ConquestMapView } from '../../../components/country-map/map/ConquestMapView.js';
import { CrisisBanner } from '../national/CrisisBanner.js';
import { EconomyStrip } from '../national/EconomyStrip.js';
import { OrderBar } from '../orders/OrderBar.js';
import { selectionOnly } from '../../../components/country-map/orders/selectionOnly.js';
import { useMapOrders } from '../orders/useMapOrders.js';
import { PresidencyStrip } from '../presidency/PresidencyStrip.js';
import { LeaveRoomButton } from './LeaveRoomButton.js';
import { OnlineEnd } from './OnlineEnd.js';
import { OnlineEvent } from './OnlineEvent.js';
import { OnlineLog } from './OnlineLog.js';
import { OnlineNotice } from './OnlineNotice.js';
import { OnlinePresidency } from './OnlinePresidency.js';
import { armyColors } from './onlineLabels.js';
import { SeatList } from './SeatList.js';
import { TurnPlan } from './TurnPlan.js';
import { TurnTimer } from './TurnTimer.js';
import { useOnlineTurn } from './useOnlineTurn.js';
import type { OnlineTurn } from './useOnlineTurn.js';
import '../national/national.css';
import '../politics/politics.css';
import '../trades/trades.css';

interface OnlineBoardProps {
  room: ConquestRoomView;
  turn: OnlineTurn;
}

/** The shared board seen from your seat: solo HUD, map and panels, plus rivals, the turn plan and the timer. */
function OnlineBoard({ room, turn }: OnlineBoardProps) {
  const { t } = useTranslation();
  const match = room.match!;
  const { planned, isOpen, order, selected, select } = turn;
  const game = useMemo(
    () => seatView(match, room.you, MATCH_ACTIONS_PER_ROUND - room.plan.length),
    [match, room.you, room.plan.length],
  );
  const { event = null, incumbent } = findSeat(match, room.you)!;
  const board = useMemo(() => ({ ...game, pendingEvent: event }), [game, event]);
  const commanded = useMemo(() => commandedBy(match, room.you), [match, room.you]);
  const armies = useMemo(() => armyColors(match), [match]);
  const mapOrders = useMapOrders(planned, order, select);
  const orders = useMemo(() => (isOpen ? mapOrders : selectionOnly(select)), [isOpen, mapOrders, select]);
  return (
    <div className="conquest-screen">
      <div className="conquest-topbar">
        <BackLink />
        <TurnTimer room={room} />
        <LeaveRoomButton />
      </div>
      <OnlineNotice game={game} />
      <ConquestHud game={game} hasProgram={!presidentSeat(match)} />
      <CrisisBanner game={game} />
      <div className="conquest-strips">
        <EconomyStrip game={game} />
        {game.presidency && holdsPresidency(game) && (
          <PresidencyStrip
            game={game.presidency.game}
            showInflation={!game.economy}
            flatPoints={incumbent ? INCUMBENT_POINTS : undefined}
          />
        )}
      </div>
      <div className="conquest-layout">
        <div className="conquest-map-column">
          <ConquestMapView
            game={board}
            selected={selected}
            onSelect={select}
            commanded={commanded}
            armyColors={armies}
            orders={orders}
          />
          {order && <OrderBar key={order.from} game={planned} order={order} />}
          <MapLegend game={game} />
        </div>
        <div className="conquest-side">
          <OnlineEvent key={match.turn} room={room} />
          <OnlinePresidency key={`presidency-${match.turn}`} room={room} />
          <TurnPlan key={`plan-${match.turn}`} room={room} game={planned} />
          {selected ? (
            <ProvincePanel
              game={game}
              planned={isOpen ? planned : null}
              id={selected}
              onClose={() => select(null)}
            />
          ) : (
            <p className="conquest-panel conquest-muted">{t('conquest.panel.empty')}</p>
          )}
          {isOpen && <ActionBar game={planned} />}
          <SeatList room={room} />
          <OnlineLog room={room} game={game} />
        </div>
      </div>
      {match.isOver && <OnlineEnd room={room} game={game} />}
    </div>
  );
}

export function OnlineGame({ room }: { room: ConquestRoomView }) {
  const turn = useOnlineTurn(room);
  return (
    <ConquestPlayContext value={turn.play}>
      <OnlineBoard room={room} turn={turn} />
    </ConquestPlayContext>
  );
}
