import { useMemo, useState } from 'react';
import {
  MATCH_ACTIONS_PER_ROUND,
  MATCH_ACTION_TYPES,
  findSeat,
  isSeatActive,
  projectConquestPlan,
  seatActionError,
  seatView,
} from '@republica/game-engine';
import type {
  ConquestAction,
  ConquestMatchAction,
  ConquestRoomView,
  ConquestState,
} from '@republica/game-engine';
import type { ConquestPlay } from '../conquestPlay.js';
import { isSidePanelLayout } from '../layout.js';
import { changeTroopOrder, startTroopOrder } from '../orders/troopOrder.js';
import type { TroopOrder } from '../../../components/country-map/orders/mapOrders.js';
import { useOnlineStore } from './onlineStore.js';

const isMatchAction = (action: ConquestAction): action is ConquestMatchAction =>
  (MATCH_ACTION_TYPES as readonly string[]).includes(action.type);

export interface OnlineTurn {
  /** Your seat after the orders planned so far: what the next one starts from. */
  planned: ConquestState;
  /** You can still change your plan. */
  isOpen: boolean;
  play: ConquestPlay;
  order: TroopOrder | null;
  selected: string | null;
  select: (id: string | null) => void;
}

function canStillPlan({ match, members, you }: ConquestRoomView): boolean {
  const seat = findSeat(match!, you)!;
  const { submitted } = members.find((member) => member.seat === you)!;
  return isSeatActive(seat) && !seat.left && !submitted && !match!.isOver;
}

/** Your turn in progress: every order the solo panels or the map give joins the plan. */
export function useOnlineTurn(room: ConquestRoomView): OnlineTurn {
  const { you, plan, choice } = room;
  const match = room.match!;
  const setPlan = useOnlineStore((s) => s.setPlan);
  const [selected, setSelected] = useState(() =>
    isSidePanelLayout() ? findSeat(match, you)!.career.home : null,
  );
  const [picked, setPicked] = useState<{ turn: number; order: TroopOrder } | null>(null);
  const isOpen = canStillPlan(room);
  const order = isOpen && picked?.turn === match.turn ? picked.order : null;
  const projected = useMemo(
    () => projectConquestPlan(match, you, plan, choice ?? undefined).match,
    [match, you, plan, choice],
  );
  const planned = useMemo(
    () => seatView(projected, you, MATCH_ACTIONS_PER_ROUND - plan.length),
    [projected, you, plan.length],
  );

  const play = useMemo<ConquestPlay>(() => {
    const pick = (next: TroopOrder | null) => setPicked(next && { turn: match.turn, order: next });
    const act = (action: ConquestAction) => {
      if (isMatchAction(action)) setPlan([...plan, action]);
      setPicked(null);
    };
    return {
      act,
      errorOf: (_game, action) =>
        isMatchAction(action) ? seatActionError(projected, you, action, plan.length) : 'bad_action',
      startOrder: (from, unit) => {
        setSelected(from);
        pick(startTroopOrder(planned, from, unit));
      },
      updateOrder: (change) => pick(order && changeTroopOrder(planned, order, change)),
      giveOrder: (to) => {
        if (!order) return;
        act({ type: 'move_troops', to, ...order });
        setSelected(isSidePanelLayout() ? to : null);
      },
      cancelOrder: () => setPicked(null),
    };
  }, [match.turn, order, plan, planned, projected, setPlan, you]);

  const select = useMemo(
    () => (id: string | null) => {
      setSelected(id);
      setPicked(null);
    },
    [],
  );
  return { planned, isOpen, play, order, selected, select };
}
