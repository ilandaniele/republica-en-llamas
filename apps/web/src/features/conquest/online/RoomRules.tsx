import { useTranslation } from 'react-i18next';
import type { ConquestRoomView } from '@republica/game-engine';
import { homesClash } from './onlineLabels.js';
import { useOnlineStore } from './onlineStore.js';

type Rule = 'warMode' | 'events';

const RULES: readonly Rule[] = ['warMode', 'events'];

/** War mode and event cards: the host switches them, everyone else sees what was picked. */
export function RoomRules({ room }: { room: ConquestRoomView }) {
  const { t } = useTranslation();
  const operate = useOnlineStore((s) => s.operate);
  const busy = useOnlineStore((s) => s.busy);
  const isHost = room.you === room.host;
  return (
    <section className="online-card online-rules" aria-labelledby="online-rules-title">
      <h2 id="online-rules-title" className="online-card-title">
        {t('conquest.online.rules')}
      </h2>
      {RULES.map((rule) => {
        const id = `online-rule-${rule}`;
        const label = t(`conquest.online.${rule}`);
        return isHost ? (
          <div key={rule} className="conquest-toggle">
            <input
              id={id}
              type="checkbox"
              checked={room[rule]}
              disabled={busy}
              aria-describedby={`${id}-hint`}
              onChange={(event) => void operate({ op: 'lobby', body: { [rule]: event.target.checked } })}
            />
            <div>
              <label htmlFor={id}>{label}</label>
              <p id={`${id}-hint`} className="conquest-muted">
                {t(`conquest.online.${rule}Hint`)}
              </p>
            </div>
          </div>
        ) : (
          <p key={rule} className="online-rule" data-on={room[rule]}>
            {t(room[rule] ? 'conquest.online.ruleOn' : 'conquest.online.ruleOff', { rule: label })}
          </p>
        );
      })}
      {!isHost && <p className="conquest-muted">{t('conquest.online.rulesHostOnly')}</p>}
      {homesClash(room) && (
        <p className="conquest-action-reason" role="status">
          {t('conquest.online.sameHome')}
        </p>
      )}
    </section>
  );
}
