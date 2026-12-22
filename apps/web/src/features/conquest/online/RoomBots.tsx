import { useTranslation } from 'react-i18next';
import { ONLINE_BOTS_MAX } from './onlineApi.js';
import { useOnlineStore } from './onlineStore.js';
import type { RoomRuleProps } from './RoomRules.js';

/** How many empty seats bots fill: the host picks, everyone else reads it. */
export function RoomBots({ room, isHost }: RoomRuleProps) {
  const { t } = useTranslation();
  const operate = useOnlineStore((s) => s.operate);
  const busy = useOnlineStore((s) => s.busy);
  const bots = room.members.filter((member) => member.bot).length;
  const free = Math.min(ONLINE_BOTS_MAX, room.maxPlayers - room.members.length + bots);
  if (!isHost)
    return (
      <p className="online-rule" data-on={bots > 0}>
        {t('conquest.online.botsPicked', { count: bots })}
      </p>
    );
  return (
    <div className="online-bots">
      <label className="conquest-field conquest-field-inline">
        <span>{t('conquest.online.bots')}</span>
        <select
          value={bots}
          disabled={busy || free === 0}
          aria-describedby="online-bots-hint"
          onChange={(event) => void operate({ op: 'lobby', body: { bots: Number(event.target.value) } })}
        >
          {Array.from({ length: free + 1 }, (_, count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </label>
      <p id="online-bots-hint" className="conquest-muted">
        {t('conquest.online.botsHint')}
      </p>
    </div>
  );
}
