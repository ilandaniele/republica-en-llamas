import { useTranslation } from 'react-i18next';
import type { ConquestMatchLogEntry, ConquestRoomView, ConquestState } from '@republica/game-engine';
import { errorText, officeName } from '../labels.js';
import type { Translate } from '../labels.js';
import { seatName } from './onlineLabels.js';

const SHOWN = 12;

function entryText(t: Translate, entry: ConquestMatchLogEntry, room: ConquestRoomView, game: ConquestState) {
  const name = seatName(room, entry.seat);
  switch (entry.kind) {
    case 'election':
    case 'reelection': {
      const values = {
        name,
        office: officeName(t, entry.office),
        share: Math.round(entry.share),
        rival: Math.round(entry.rival),
      };
      return t(entry.won ? 'conquest.online.log.won' : 'conquest.online.log.lost', values);
    }
    case 'skipped':
      return t('conquest.online.log.skipped', { name, reason: errorText(t, entry.error, game) });
    default:
      return t(`conquest.online.log.${entry.kind}`, { name });
  }
}

/** Latest results first: elections between players, attacks, departures and dropped actions. */
export function OnlineLog({ room, game }: { room: ConquestRoomView; game: ConquestState }) {
  const { t } = useTranslation();
  const entries = room.match!.log.slice(-SHOWN).reverse();
  if (!entries.length) return null;
  return (
    <section className="conquest-log" aria-labelledby="online-log-title">
      <h2 id="online-log-title" className="conquest-panel-heading">
        {t('conquest.online.log')}
      </h2>
      <ol>
        {entries.map((entry, index) => (
          <li key={`${entry.turn}-${index}`} data-kind={entry.kind}>
            <span className="conquest-muted tabular-nums">{entry.turn}</span>{' '}
            {entryText(t, entry, room, game)}
          </li>
        ))}
      </ol>
    </section>
  );
}
