import { atomOf } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { AlarmClock } from './AlarmClock.js';
import { BodyReport } from './BodyReport.js';
import { IncomingNotice } from './IncomingNotice.js';
import { Programme } from './Programme.js';
import { WorldReport } from './WorldReport.js';
import './atom.css';

/** The nuclear age: how close the end is, who has the bomb, your own body and the country's programme. */
export function AtomTab({ game }: { game: ConquestState }) {
  return (
    <div className="atom-tab">
      <IncomingNotice game={game} />
      <AlarmClock alarm={atomOf(game).alarm} />
      <WorldReport game={game} />
      <BodyReport game={game} />
      <Programme game={game} />
    </div>
  );
}
