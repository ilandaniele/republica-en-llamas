import { useTranslation } from 'react-i18next';
import { matchStandings } from '@republica/game-engine';
import type { ConquestRoomView, ConquestState } from '@republica/game-engine';
import { Modal } from '../../../components/Modal.js';
import { officeName } from '../labels.js';
import { LifeChapters } from '../trades/LifeStory.js';
import { useOnlineStore } from './onlineStore.js';
import { identityColor, seatName } from './onlineLabels.js';

/** Final count: winners by points, full standings, your life, and a way back to a new room. */
export function OnlineEnd({ room, game }: { room: ConquestRoomView; game: ConquestState }) {
  const { t } = useTranslation();
  const exit = useOnlineStore((s) => s.exit);
  const match = room.match!;
  const standings = matchStandings(match);
  const [first, second] = standings;
  const wasTied = match.winners.length === 1 && first?.score === second?.score;
  const names = match.winners.map((seat) => seatName(room, seat)).join(', ');
  const title = match.winners.includes(room.you)
    ? t('conquest.online.youWon')
    : names
      ? t('conquest.online.winners', { names })
      : t('conquest.online.noWinner');
  return (
    <div className="conquest-backdrop">
      <Modal className="conquest-dialog" aria-labelledby="online-end-title">
        <p className="conquest-muted">{t('conquest.online.finished')}</p>
        <h2 id="online-end-title" className="conquest-panel-title">
          {title}
        </h2>
        {room.ranking && (
          <p className="conquest-muted" role="status">
            {t(`conquest.online.ranking.${room.ranking}`)}
          </p>
        )}
        <h3 className="conquest-panel-heading">{t('conquest.online.standings')}</h3>
        {wasTied && <p className="conquest-muted">{t('conquest.online.tieBreak')}</p>}
        <ol className="online-members">
          {standings.map((seat) => (
            <li key={seat.id} className="online-member" data-you={seat.id === room.you}>
              <span
                className="conquest-swatch"
                style={{ background: identityColor({ party: seat.career.party, founded: seat.founded }) }}
                aria-hidden="true"
              />
              <span className="online-member-name">
                {seatName(room, seat.id)}{' '}
                {(seat.bot || seat.ai) && (
                  <span className="conquest-muted">
                    {t(`conquest.online.status.${seat.bot ? 'bot' : 'ai'}`)}
                  </span>
                )}
              </span>
              <span className="online-member-meta">{officeName(t, seat.career.office)}</span>
              <span className="online-member-score tabular-nums">
                {t('conquest.online.points', { points: seat.score })}
              </span>
            </li>
          ))}
        </ol>
        {!!game.life?.chapters.length && (
          <>
            <h3 className="conquest-panel-heading">{t('conquest.life.title')}</h3>
            <LifeChapters game={game} />
          </>
        )}
        <button type="button" className="conquest-button" data-tone="primary" onClick={exit}>
          {t('conquest.online.newRoom')}
        </button>
      </Modal>
    </div>
  );
}
