import { useTranslation } from 'react-i18next';
import { MATCH_AFK_ROUNDS, armyTroops } from '@republica/game-engine';
import type { ConquestRoomMember, ConquestRoomView, ConquestSeat } from '@republica/game-engine';
import { officeName } from '../labels.js';
import type { Translate } from '../labels.js';
import { identityColor } from './onlineLabels.js';

type SeatState =
  'ai' | 'bot' | 'left' | 'dead' | 'eliminated' | 'offline' | 'away' | 'submitted' | 'thinking';

function seatState(seat: ConquestSeat, member: ConquestRoomMember): SeatState {
  if (seat.career.status === 'dead' || seat.career.status === 'eliminated') return seat.career.status;
  if (seat.bot) return 'bot';
  if (seat.ai) return 'ai';
  if (seat.left) return 'left';
  if (!member.online) return 'offline';
  if (member.submitted) return 'submitted';
  return seat.idleRounds >= MATCH_AFK_ROUNDS ? 'away' : 'thinking';
}

function seatMeta(t: Translate, room: ConquestRoomView, seat: ConquestSeat): string {
  const match = room.match!;
  const role =
    seat.career.status === 'resistance'
      ? t('conquest.online.status.resistance')
      : officeName(t, seat.career.office);
  const nation = room.nations[seat.id];
  const { path = 'none' } = seat.career;
  const parts = [
    role,
    ...(path === 'none' ? [] : [t(`conquest.path.${path}`)]),
    ...(nation ? [t('conquest.online.approval', { approval: nation.approval })] : []),
    ...(match.war ? [t('conquest.online.troops', { count: armyTroops(match, seat.id) })] : []),
  ];
  return parts.join(' · ');
}

/** Every player at a glance: party colour, office or army, points and whether their turn is in. */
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
                style={{ background: identityColor({ party: seat.career.party, founded: seat.founded }) }}
                aria-hidden="true"
              />
              <span className="online-member-name">
                {member.name}{' '}
                {seat.id === room.you && <span className="conquest-muted">{t('conquest.online.you')}</span>}
              </span>
              <span className="online-member-meta">{seatMeta(t, room, seat)}</span>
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
