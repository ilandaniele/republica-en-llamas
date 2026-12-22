import { useTranslation } from 'react-i18next';
import { CONQUEST_SCENARIOS } from '@republica/game-engine';
import { seatName } from './onlineLabels.js';
import { useOnlineStore } from './onlineStore.js';
import type { RoomRuleProps } from './RoomRules.js';

/** Who starts as the era's sitting president: the host gives the role to a person or to nobody. */
export function RoomPresident({ room, isHost }: RoomRuleProps) {
  const { t } = useTranslation();
  const operate = useOnlineStore((s) => s.operate);
  const busy = useOnlineStore((s) => s.busy);
  const { scenarioId, president } = room;
  if (!scenarioId) return null;
  const { name } = CONQUEST_SCENARIOS[scenarioId].president;
  if (!isHost)
    return (
      <p className="online-rule" data-on={!!president}>
        {president
          ? t('conquest.online.presidentPicked', { name, player: seatName(room, president) })
          : t('conquest.online.presidentNone')}
      </p>
    );
  return (
    <>
      <label className="conquest-field">
        <span>{t('conquest.online.president', { name })}</span>
        <select
          value={president ?? ''}
          disabled={busy}
          aria-describedby="online-president-hint"
          onChange={(event) => void operate({ op: 'lobby', body: { president: event.target.value || null } })}
        >
          <option value="">{t('conquest.online.presidentNobody')}</option>
          {room.members
            .filter((member) => !member.bot)
            .map((member) => (
              <option key={member.seat} value={member.seat}>
                {member.name}
              </option>
            ))}
        </select>
      </label>
      <p id="online-president-hint" className="conquest-muted">
        {t('conquest.online.presidentHint')}
      </p>
    </>
  );
}
