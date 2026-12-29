import { presidentialCard } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ConquestLog } from '../ConquestLog.js';
import { currentDeal } from '../turnDeal.js';
import { TurnSteps } from '../TurnSteps.js';
import { HouseholdStrip } from '../voter/HouseholdStrip.js';

/** What the turn still asks for and what has happened lately. */
export default function TurnDrawer({ game }: { game: ConquestState }) {
  return (
    <div className="drawer-stack">
      <TurnSteps game={game} deal={currentDeal(game, presidentialCard(game))} />
      <HouseholdStrip game={game} />
      <ConquestLog game={game} />
    </div>
  );
}
