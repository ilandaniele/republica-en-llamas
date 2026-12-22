import { useTranslation } from 'react-i18next';
import type { ConquestPublicRoom } from '@republica/game-engine';
import type { Translate } from '../labels.js';
import { eraLabel } from './onlineLabels.js';
import { useOnlineStore } from './onlineStore.js';
import { usePublicRooms } from './usePublicRooms.js';

function openedLabel(t: Translate, seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return t('conquest.online.publicRooms.justNow');
  if (minutes < 60) return t('conquest.online.publicRooms.minutesAgo', { count: minutes });
  return t('conquest.online.publicRooms.hoursAgo', { count: Math.floor(minutes / 60) });
}

interface PublicRoomRowProps {
  room: ConquestPublicRoom;
  disabled: boolean;
  onJoin: (code: string) => void;
}

function PublicRoomRow({ room, disabled, onJoin }: PublicRoomRowProps) {
  const { t } = useTranslation();
  const title = room.host
    ? t('conquest.online.publicRooms.of', { name: room.host })
    : t('conquest.online.publicRooms.unnamed');
  const details = [
    eraLabel(t, room.scenarioId),
    ...(room.warMode ? [t('conquest.online.publicRooms.atWar')] : []),
    t('conquest.online.players', { count: room.players, max: room.maxPlayers }),
    openedLabel(t, room.openedAgo),
  ];
  return (
    <li className="online-room">
      <div>
        <p className="online-member-name">{title}</p>
        <p id={`online-room-${room.code}`} className="online-member-meta tabular-nums">
          {details.join(' · ')}
        </p>
      </div>
      <button
        type="button"
        className="conquest-button"
        disabled={disabled}
        aria-label={t('conquest.online.publicRooms.join', { room: title })}
        aria-describedby={`online-room-${room.code}`}
        onClick={() => onJoin(room.code)}
      >
        {t('conquest.online.join')}
      </button>
    </li>
  );
}

interface PublicRoomsProps {
  canJoin: boolean;
  onJoin: (code: string) => void;
}

/** Rooms their hosts opened to anyone, joined with one tap once the player has a name. */
export function PublicRooms({ canJoin, onJoin }: PublicRoomsProps) {
  const { t } = useTranslation();
  const busy = useOnlineStore((s) => s.busy);
  const { data: rooms, isError } = usePublicRooms();
  const status = rooms
    ? !rooms.length && 'conquest.online.publicRooms.empty'
    : isError
      ? 'conquest.online.publicRooms.error'
      : 'conquest.online.publicRooms.loading';
  return (
    <section className="online-card" aria-labelledby="online-public-title">
      <h2 id="online-public-title" className="online-card-title">
        {t('conquest.online.publicRooms.title')}
      </h2>
      {status && (
        <p className="conquest-muted" role="status">
          {t(status)}
        </p>
      )}
      {!!rooms?.length && !canJoin && (
        <p className="conquest-muted">{t('conquest.online.publicRooms.needsName')}</p>
      )}
      {!!rooms?.length && (
        <ul className="online-members">
          {rooms.map((room) => (
            <PublicRoomRow key={room.code} room={room} disabled={busy || !canJoin} onJoin={onJoin} />
          ))}
        </ul>
      )}
    </section>
  );
}
