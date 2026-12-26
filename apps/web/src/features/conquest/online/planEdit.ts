import { conquestPlanError } from '@republica/game-engine';
import type { ConquestMatchAction, ConquestRoomView } from '@republica/game-engine';

/** Your plan without one order, nor the ones that only made sense after it. */
export function planWithout({ match, you, plan, choice }: ConquestRoomView, order: number) {
  const drop = (orders: readonly ConquestMatchAction[], at: number) =>
    orders.filter((_, position) => position !== at);
  let left = drop(plan, order);
  for (;;) {
    const refusal = left.length ? conquestPlanError(match!, you, left, choice ?? undefined) : null;
    if (!refusal) return left;
    left = drop(left, refusal.index);
  }
}
