import { useTranslation } from 'react-i18next';
import { HISTORICAL_SCENARIOS } from '@republica/game-engine';
import type { ConquestRoomView, ScenarioId } from '@republica/game-engine';
import { useEntitlements } from '../../../hooks/useEntitlements.js';
import { ScenarioPicker } from '../ScenarioPicker.js';
import { eraOf } from '../startingPoint.js';
import { eraLabel, homesClash, seatName } from './onlineLabels.js';
import { useOnlineStore } from './onlineStore.js';
import { RoomBots } from './RoomBots.js';
import { RoomPresident } from './RoomPresident.js';

type Rule = 'warMode' | 'events' | 'isPublic';

const RULES: readonly Rule[] = ['warMode', 'events', 'isPublic'];

export interface RoomRuleProps {
  room: ConquestRoomView;
  isHost: boolean;
}

/**
 * Starting era: the host picks it (locked scenarios show locked; the server checks the host's
 * entitlement again), everyone else reads it.
 */
function RoomScenario({ room, isHost }: RoomRuleProps) {
  const { t } = useTranslation();
  const operate = useOnlineStore((s) => s.operate);
  const busy = useOnlineStore((s) => s.busy);
  const { hasEntitlement } = useEntitlements();
  const isLocked = (id: ScenarioId) => !hasEntitlement(HISTORICAL_SCENARIOS[id].entitlementRequired);
  const { scenarioId, president } = room;
  return (
    <div className="online-scenario">
      {isHost ? (
        <ScenarioPicker
          start={scenarioId ?? 'free'}
          isLocked={isLocked}
          disabled={busy}
          onStart={(start) => void operate({ op: 'lobby', body: { scenarioId: eraOf(start) } })}
        />
      ) : (
        <p className="online-rule" data-on={scenarioId !== null}>
          {t('conquest.online.scenarioPicked', { label: eraLabel(t, scenarioId) })}
        </p>
      )}
      <p className="conquest-muted">
        {president
          ? t('conquest.online.scenarioHintGoverned', { player: seatName(room, president) })
          : t('conquest.online.scenarioHint')}
      </p>
      <RoomPresident room={room} isHost={isHost} />
    </div>
  );
}

/** Bots, starting at war, event cards and the public list: the host sets them, everyone else sees what was picked. */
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
      <RoomScenario room={room} isHost={isHost} />
      <RoomBots room={room} isHost={isHost} />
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
