import { useTranslation } from 'react-i18next';
import { CONQUEST_PARTY_COLORS, MATCH_AFK_ROUNDS } from '@republica/game-engine';
import type { ConquestRoomMember, ConquestRoomView, ConquestSeat } from '@republica/game-engine';
import { officeName } from '../labels.js';

type SeatState = 'left' | 'dead' | 'offline' | 'away' | 'submitted' | 'thinking';

function seatState(seat: ConquestSeat, member: ConquestRoomMember): SeatState {
  if (seat.left) return 'left';
  if (seat.career.status === 'dead') return 'dead';
  if (!member.online) return 'offline';
  if (member.submitted) return 'submitted';
  return seat.idleRounds >= MATCH_AFK_ROUNDS ? 'away' : 'thinking';
}

/** Every player at a glance: party colour, office, points and whether their turn is in. */
export function SeatList({ room }: { room: ConquestRoomView }) {
  const { t } = useTranslation();
  const match = room.match!;
  const seats = [...match.seats].sort((a, b) => b.score - a.score);
  return (
    <section className="conquest-panel online-seats" aria-labelledby="online-seats-title">
      <h2 id="online-seats-title" className="conquest-panel-heading">
        {t('conquest.online.rivals')}
      </h2>
      <ol className="online-members">
        {seats.map((seat) => {
          const member = room.members.find((entry) => entry.seat === seat.id)!;
          const state = seatState(seat, member);
          return (
            <li key={seat.id} className="online-member" data-state={state} data-you={seat.id === room.you}>
              <span
                className="conquest-swatch"
                style={{ background: CONQUEST_PARTY_COLORS[seat.career.party] }}
                aria-hidden="true"
              />
              <span className="online-member-name">
                {member.name}{' '}
                {seat.id === room.you && <span className="conquest-muted">{t('conquest.online.you')}</span>}
              </span>
              <span className="online-member-meta">{officeName(t, seat.career.office)}</span>
              <span className="online-member-score tabular-nums">
                {t('conquest.online.points', { points: seat.score })}
              </span>
              <span className="online-member-state">{t(`conquest.online.status.${state}`)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
