import { useTranslation } from 'react-i18next';
import {
  AI_PARTIES,
  CONQUEST_PROVINCE_IDS,
  CONQUEST_TRADES,
  TRADES,
  TRADE_GROUPS,
  scenarioDrawnParties,
} from '@republica/game-engine';
import type { AiPartyId, ConquestRoomMember, ConquestRoomView, ConquestTrade } from '@republica/game-engine';
import { SceneBackdrop } from '../../../components/scene/SceneBackdrop.js';
import { useTransientValue } from '../../../hooks/useTransientValue.js';
import { ONLINE_PATH } from '../../../lib/paths.js';
import { BackLink } from '../BackLink.js';
import { ConfirmAction } from '../ConfirmAction.js';
import { officeName, provinceName } from '../labels.js';
import { LeaveRoomButton } from './LeaveRoomButton.js';
import { formatRoomCode } from './onlineApi.js';
import { OnlineNotice } from './OnlineNotice.js';
import { FoundParty } from './FoundParty.js';
import type { LobbyUpdate } from './FoundParty.js';
import { homesClash, identityColor, identityName, lobbyIdentity } from './onlineLabels.js';
import { useOnlineStore } from './onlineStore.js';
import { RoomRules } from './RoomRules.js';

const PROVINCES = [...CONQUEST_PROVINCE_IDS].sort((a, b) => provinceName(a).localeCompare(provinceName(b)));

type LobbyUpdater = (body: LobbyUpdate) => void;

function inviteUrl(code: string): string {
  return `${window.location.origin}${ONLINE_PATH}?code=${code}`;
}

function ShareCode({ code }: { code: string }) {
  const { t } = useTranslation();
  const [copied, flashCopied] = useTransientValue(false);
  const text = `${t('conquest.online.shareText', { code: formatRoomCode(code) })} ${inviteUrl(code)}`;
  const copy = () => {
    void navigator.clipboard?.writeText(text).then(() => flashCopied(true, 2000));
  };
  return (
    <div className="online-code" aria-label={t('conquest.online.code')}>
      <p className="online-code-value tabular-nums">{formatRoomCode(code)}</p>
      <p className="conquest-muted">{t('conquest.online.shareHint')}</p>
      <div className="online-code-actions">
        <button type="button" className="conquest-button" onClick={copy}>
          <span role="status">{copied ? t('conquest.online.copied') : t('conquest.online.copy')}</span>
        </button>
        {typeof navigator.share === 'function' && (
          <button
            type="button"
            className="conquest-button"
            onClick={() => void navigator.share({ text, url: inviteUrl(code) }).catch(() => {})}
          >
            {t('conquest.online.share')}
          </button>
        )}
      </div>
    </div>
  );
}

/** The host sends someone away in two steps; it is final for this room. */
function RemovePlayer({ member }: { member: ConquestRoomMember }) {
  const { t } = useTranslation();
  const operate = useOnlineStore((s) => s.operate);
  const busy = useOnlineStore((s) => s.busy);
  const label = t('conquest.online.removePlayer', { name: member.name });
  return (
    <div className="online-member-remove">
      <ConfirmAction
        label={label}
        question={t('conquest.online.removePlayerConfirm', { name: member.name })}
        confirmLabel={label}
        onConfirm={() => {
          if (!busy) void operate({ op: 'remove', body: { seat: member.seat } });
        }}
      />
    </div>
  );
}

function MemberRow({ member, room }: { member: ConquestRoomMember; room: ConquestRoomView }) {
  const { t } = useTranslation();
  const isHost = member.seat === room.host;
  const identity = lobbyIdentity(room, member);
  return (
    <li className="online-member" data-ready={member.ready || isHost} data-online={member.online}>
      <span className="conquest-swatch" style={{ background: identityColor(identity) }} aria-hidden="true" />
      <span className="online-member-name">
        {member.name}{' '}
        {member.seat === room.you && <span className="conquest-muted">{t('conquest.online.you')}</span>}
      </span>
      <span className="online-member-meta">
        {member.seat === room.president && `${officeName(t, 'presidente')} · `}
        {identityName(t, identity)} · {provinceName(member.home)}
        {member.trade && ` · ${t(`conquest.path.${member.trade}`)}`}
      </span>
      <span className="online-member-state">
        {isHost
          ? t('conquest.online.host')
          : member.bot
            ? t('conquest.online.status.bot')
            : member.ready
              ? t('conquest.online.ready')
              : t('conquest.online.waitingPlayer')}
      </span>
      {room.you === room.host && !isHost && !member.bot && <RemovePlayer member={member} />}
    </li>
  );
}

/** What you live from: free to pick here, while changing it during the match costs an action and money. */
function TradeField({ trade, update }: Pick<ConquestRoomMember, 'trade'> & { update: LobbyUpdater }) {
  const { t } = useTranslation();
  return (
    <div className="online-trade">
      <label className="conquest-field">
        <span>{t('conquest.path.title')}</span>
        <select
          value={trade ?? ''}
          aria-describedby="online-trade-hint"
          onChange={(event) => update({ trade: (event.target.value || null) as ConquestTrade | null })}
        >
          <option value="">{t('conquest.path.none')}</option>
          {TRADE_GROUPS.map((group) => (
            <optgroup key={group} label={t(`conquest.path.group.${group}`)}>
              {CONQUEST_TRADES.filter((id) => TRADES[id].group === group).map((id) => (
                <option key={id} value={id}>
                  {t(`conquest.path.${id}`)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <p id="online-trade-hint" className="conquest-muted">
        {t(trade ? `conquest.path.good.${trade}` : 'conquest.online.tradeHint')}
      </p>
    </div>
  );
}

interface MemberSettingsProps {
  room: ConquestRoomView;
  me: ConquestRoomMember;
  update: LobbyUpdater;
}

/** Party and home are free to pick, except for whoever starts as the sitting president. */
function OriginFields({ room, me, update }: MemberSettingsProps) {
  const { t } = useTranslation();
  if (me.seat === room.president)
    return (
      <p className="online-rule" data-on="true">
        {t('conquest.online.presidentSeat', {
          party: identityName(t, lobbyIdentity(room, me)),
          province: provinceName(me.home),
        })}
      </p>
    );
  const others = room.members.filter((member) => member !== me && !member.bot);
  const taken = new Set(others.map((member) => member.party));
  const drawn = scenarioDrawnParties(room.scenarioId);
  const parties = AI_PARTIES.filter((party) => !taken.has(party) && !drawn.includes(party));
  return (
    <>
      <label className="conquest-field">
        <span>{t('conquest.online.party')}</span>
        <select
          value={me.party ?? ''}
          onChange={(event) => update({ party: event.target.value as AiPartyId })}
        >
          {parties.map((party) => (
            <option key={party} value={party}>
              {t(`conquest.party.${party}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="conquest-field">
        <span>{t('conquest.online.home')}</span>
        <select value={me.home} onChange={(event) => update({ home: event.target.value })}>
          {PROVINCES.map((id) => (
            <option key={id} value={id}>
              {provinceName(id)}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}

function MySettings({ room, me }: Omit<MemberSettingsProps, 'update'>) {
  const { t } = useTranslation();
  const operate = useOnlineStore((s) => s.operate);
  const busy = useOnlineStore((s) => s.busy);
  const update: LobbyUpdater = (body) => void operate({ op: 'lobby', body });
  return (
    <fieldset className="online-card online-settings" disabled={busy}>
      <OriginFields room={room} me={me} update={update} />
      <TradeField trade={me.trade} update={update} />
      {me.seat !== room.president && <FoundParty room={room} me={me} update={update} />}
      {me.seat !== room.host && (
        <label className="conquest-toggle">
          <input
            type="checkbox"
            checked={me.ready}
            onChange={(event) => update({ ready: event.target.checked })}
          />
          <span>{t('conquest.online.readyToggle')}</span>
        </label>
      )}
    </fieldset>
  );
}

function StartButton({ room }: { room: ConquestRoomView }) {
  const { t } = useTranslation();
  const operate = useOnlineStore((s) => s.operate);
  const busy = useOnlineStore((s) => s.busy);
  const canStart =
    room.members.length >= 2 &&
    room.members.every((member) => member.seat === room.host || member.ready) &&
    !homesClash(room);
  return (
    <div className="online-start">
      <button
        type="button"
        className="play-button"
        data-tone="primary"
        disabled={busy || !canStart}
        aria-describedby="online-start-hint"
        onClick={() => void operate({ op: 'start' })}
      >
        {t('conquest.online.start')}
      </button>
      <p id="online-start-hint" className="conquest-muted">
        {t('conquest.online.startHint')}
      </p>
    </div>
  );
}

/** Waiting room: share the code, set the rules, pick or found a party, a home and a trade, ready up, host starts. */
export function OnlineLobby({ room }: { room: ConquestRoomView }) {
  const { t } = useTranslation();
  const me = room.members.find((member) => member.seat === room.you)!;
  return (
    <div className="conquest-setup online-lobby">
      <SceneBackdrop scene="mesa" quiet />
      <BackLink />
      <h1 className="conquest-setup-title">
        {t('conquest.online.room', { code: formatRoomCode(room.code) })}
      </h1>
      <OnlineNotice />
      <ShareCode code={room.code} />
      <section aria-labelledby="online-players-title">
        <h2 id="online-players-title" className="conquest-panel-heading">
          {t('conquest.online.players', { count: room.members.length, max: room.maxPlayers })}
        </h2>
        <ul className="online-members">
          {room.members.map((member) => (
            <MemberRow key={`${member.seat}-${member.name}`} member={member} room={room} />
          ))}
        </ul>
      </section>
      <RoomRules room={room} />
      <MySettings room={room} me={me} />
      {room.you === room.host && <StartButton room={room} />}
      <LeaveRoomButton />
    </div>
  );
}
