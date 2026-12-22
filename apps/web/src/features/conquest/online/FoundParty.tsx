import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONQUEST_COSTS,
  MAX_PARTY_NAME,
  PLAYER_PARTY_COLORS,
  parseFoundedParty,
} from '@republica/game-engine';
import type {
  AiPartyId,
  ConquestRoomMember,
  ConquestRoomView,
  ConquestTrade,
  PlayerParty,
} from '@republica/game-engine';

export interface LobbyUpdate {
  party?: AiPartyId;
  home?: string;
  trade?: ConquestTrade | null;
  ready?: boolean;
  founded?: PlayerParty | null;
}

function ColorPicker({
  color,
  taken,
  onChange,
}: {
  color: string;
  taken: ReadonlySet<string>;
  onChange: (color: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <fieldset className="conquest-colors">
      <legend>{t('conquest.partyDialog.color')}</legend>
      {PLAYER_PARTY_COLORS.map((option, index) => (
        <label key={option} className="conquest-color" style={{ background: option }}>
          <input
            type="radio"
            name="online-party-color"
            value={option}
            checked={color === option}
            disabled={taken.has(option)}
            onChange={() => onChange(option)}
            aria-label={`${t('conquest.partyDialog.color')} ${index + 1}`}
          />
        </label>
      ))}
    </fieldset>
  );
}

interface FoundPartyProps {
  room: ConquestRoomView;
  me: ConquestRoomMember;
  update: (body: LobbyUpdate) => void;
}

/** Name and colour of the party to found; checked here for feedback and again by the server. */
function FoundPartyForm({ room, me, update }: FoundPartyProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(me.founded?.name ?? '');
  const takenColors = new Set(
    room.members.flatMap((member) => (member !== me && member.founded ? [member.founded.color] : [])),
  );
  const firstFree = PLAYER_PARTY_COLORS.find((option) => !takenColors.has(option)) ?? PLAYER_PARTY_COLORS[0];
  const [color, setColor] = useState<string>(me.founded?.color ?? firstFree);
  const party = parseFoundedParty({ name, color });
  const unchanged = me.founded?.name === party?.name && me.founded?.color === party?.color;
  const canSave = !!party && !takenColors.has(color) && !unchanged;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canSave) update({ founded: party });
  };

  return (
    <form className="online-found-form" onSubmit={submit}>
      <label className="conquest-field">
        <span>{t('conquest.partyDialog.name')}</span>
        <input
          value={name}
          maxLength={MAX_PARTY_NAME}
          autoComplete="off"
          aria-describedby="online-found-rule"
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <p id="online-found-rule" className="conquest-muted" data-invalid={!!name.trim() && !party}>
        {t('conquest.online.foundRule')}
      </p>
      <ColorPicker color={color} taken={takenColors} onChange={setColor} />
      <button type="submit" className="conquest-button" data-tone="primary" disabled={!canSave}>
        {t('conquest.online.foundSave')}
      </button>
      {me.founded && (
        <p className="conquest-muted" role="status">
          {t('conquest.online.foundBy', { name: me.founded.name })}
        </p>
      )}
    </form>
  );
}

/** Found your own party instead of playing an established one: it takes that party's slot on the map. */
export function FoundParty({ room, me, update }: FoundPartyProps) {
  const { t } = useTranslation();
  const [founding, setFounding] = useState(me.founded !== null);
  const toggle = (checked: boolean) => {
    setFounding(checked);
    if (!checked && me.founded) update({ founded: null });
  };
  return (
    <div className="online-found">
      <div className="conquest-toggle">
        <input
          id="online-found-toggle"
          type="checkbox"
          checked={founding}
          aria-describedby="online-found-hint"
          onChange={(event) => toggle(event.target.checked)}
        />
        <div>
          <label htmlFor="online-found-toggle">{t('conquest.online.foundToggle')}</label>
          <p id="online-found-hint" className="conquest-muted">
            {t('conquest.online.foundHint', {
              party: me.party ? t(`conquest.party.${me.party}`) : '',
              cost: CONQUEST_COSTS.foundParty,
            })}
          </p>
        </div>
      </div>
      {founding && <FoundPartyForm room={room} me={me} update={update} />}
    </div>
  );
}
