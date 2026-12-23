import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { MATCH_TURN_LIMITS } from '@republica/game-engine';
import { SceneBackdrop } from '../../../components/scene/SceneBackdrop.js';
import { browserStorage } from '../../../lib/browserStorage.js';
import { BackLink } from '../BackLink.js';
import { ROOM_CODE_LENGTH, formatRoomCode, normalizeRoomCode } from './onlineApi.js';
import { OnlineNotice } from './OnlineNotice.js';
import { useOnlineStore } from './onlineStore.js';
import { PublicRooms } from './PublicRooms.js';

const NAME_KEY = 'conquest.online.name';
const PLAYER_COUNTS = [2, 3, 4, 5, 6];
const TURN_MINUTES = [1, 2, 5];
const TURN_LIMITS = [12, MATCH_TURN_LIMITS.default, 30];

function NumberSelect({
  label,
  value,
  options,
  format = String,
  onChange,
}: {
  label: string;
  value: number;
  options: readonly number[];
  format?: (value: number) => string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="conquest-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {options.map((option) => (
          <option key={option} value={option}>
            {format(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Name once, then type a friend's code, step into a public room or open one with its rules. */
export function OnlineEntry() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const create = useOnlineStore((s) => s.create);
  const join = useOnlineStore((s) => s.join);
  const busy = useOnlineStore((s) => s.busy);
  const [name, setName] = useState(() => browserStorage.getItem(NAME_KEY) ?? '');
  const [code, setCode] = useState(() => formatRoomCode(normalizeRoomCode(params.get('code') ?? '')));
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [minutes, setMinutes] = useState(2);
  const [turnLimit, setTurnLimit] = useState<number>(MATCH_TURN_LIMITS.default);
  const playerName = name.trim();
  const canonical = normalizeRoomCode(code);

  const remember = () => browserStorage.setItem(NAME_KEY, name.trim());
  const submitCreate = (event: FormEvent) => {
    event.preventDefault();
    remember();
    void create({ name: playerName, maxPlayers, turnSeconds: minutes * 60, turnLimit });
  };
  const joinAs = (roomCode: string) => {
    remember();
    void join(roomCode, playerName);
  };
  const submitJoin = (event: FormEvent) => {
    event.preventDefault();
    joinAs(canonical);
  };

  return (
    <div className="conquest-setup online-entry">
      <SceneBackdrop scene="mesa" quiet />
      <BackLink />
      <h1 className="conquest-setup-title">{t('conquest.online.title')}</h1>
      <p className="conquest-setup-intro">{t('conquest.online.intro')}</p>
      <OnlineNotice />
      <label className="conquest-field">
        <span>{t('conquest.online.name')}</span>
        <input
          value={name}
          maxLength={20}
          placeholder={t('conquest.online.namePlaceholder')}
          onChange={(event) => setName(event.target.value)}
          autoComplete="nickname"
          required
        />
      </label>
      <form onSubmit={submitJoin} className="online-card" aria-labelledby="online-join-title">
        <h2 id="online-join-title" className="online-card-title">
          {t('conquest.online.joinTitle')}
        </h2>
        <label className="conquest-field">
          <span>{t('conquest.online.code')}</span>
          <input
            className="online-code-input"
            value={code}
            maxLength={ROOM_CODE_LENGTH + 1}
            placeholder="ABCDE-FGH23"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setCode(formatRoomCode(normalizeRoomCode(event.target.value)))}
          />
        </label>
        <button
          type="submit"
          className="play-button"
          data-tone={canonical.length === ROOM_CODE_LENGTH ? 'primary' : 'default'}
          disabled={busy || !playerName || canonical.length !== ROOM_CODE_LENGTH}
        >
          {t('conquest.online.join')}
        </button>
      </form>
      <PublicRooms canJoin={!!playerName} onJoin={joinAs} />
      <form onSubmit={submitCreate} className="online-card" aria-labelledby="online-create-title">
        <h2 id="online-create-title" className="online-card-title">
          {t('conquest.online.createTitle')}
        </h2>
        <div className="online-options">
          <NumberSelect
            label={t('conquest.online.maxPlayers')}
            value={maxPlayers}
            options={PLAYER_COUNTS}
            onChange={setMaxPlayers}
          />
          <NumberSelect
            label={t('conquest.online.turnSeconds')}
            value={minutes}
            options={TURN_MINUTES}
            format={(count) => t('conquest.online.minutes', { count })}
            onChange={setMinutes}
          />
          <NumberSelect
            label={t('conquest.online.turnLimit')}
            value={turnLimit}
            options={TURN_LIMITS}
            onChange={setTurnLimit}
          />
        </div>
        <button type="submit" className="play-button" disabled={busy || !playerName}>
          {t('conquest.online.create')}
        </button>
      </form>
      <p className="conquest-muted">{t('conquest.online.loginNote')}</p>
    </div>
  );
}
