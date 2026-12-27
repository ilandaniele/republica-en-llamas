import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CONQUEST_COSTS,
  MAX_PARTY_NAME,
  PLAYER_PARTY_COLORS,
  conquestActionError,
  openParties,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Modal } from '../../components/Modal.js';
import { ActionButton } from './ActionButton.js';
import { useConquestStore } from './conquestStore.js';
import { errorText, partyName } from './labels.js';
import { partyColor } from '../../components/country-map/palette.js';

/** Choose the career's political home: join an established party or found your own. */
export function PartyDialog({ game, onClose }: { game: ConquestState; onClose: () => void }) {
  const { t } = useTranslation();
  const act = useConquestStore((s) => s.act);
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(PLAYER_PARTY_COLORS[0]);
  const found = { type: 'found_party', name, color } as const;
  const foundError = conquestActionError(game, found);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (foundError) return;
    act(found);
    onClose();
  };

  return (
    <div className="conquest-backdrop">
      <Modal className="conquest-dialog" aria-labelledby="conquest-party-title" onEscape={onClose}>
        <h2 id="conquest-party-title" className="conquest-dialog-title">
          {t('conquest.partyDialog.title')}
        </h2>
        <section>
          <h3 className="conquest-panel-heading">{t('conquest.partyDialog.join')}</h3>
          <p className="conquest-muted">{t('conquest.partyDialog.joinHint')}</p>
          <div className="conquest-party-grid">
            {openParties(game).map((party) => (
              <ActionButton key={party} game={game} action={{ type: 'join_party', party }} onDone={onClose}>
                <span
                  className="conquest-swatch conquest-swatch-inline"
                  style={{ background: partyColor(party, game) }}
                  aria-hidden="true"
                />
                {partyName(t, party, game)}
              </ActionButton>
            ))}
          </div>
        </section>
        <form onSubmit={submit}>
          <h3 className="conquest-panel-heading">{t('conquest.partyDialog.found')}</h3>
          <p className="conquest-muted">{t('conquest.partyDialog.foundHint')}</p>
          <label className="conquest-field">
            <span>{t('conquest.partyDialog.name')}</span>
            <input
              value={name}
              maxLength={MAX_PARTY_NAME}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <fieldset className="conquest-colors">
            <legend>{t('conquest.partyDialog.color')}</legend>
            {PLAYER_PARTY_COLORS.map((option, index) => (
              <label key={option} className="conquest-color" style={{ background: option }}>
                <input
                  type="radio"
                  name="conquest-party-color"
                  value={option}
                  checked={color === option}
                  onChange={() => setColor(option)}
                  aria-label={`${t('conquest.partyDialog.color')} ${index + 1}`}
                />
              </label>
            ))}
          </fieldset>
          {foundError && name.trim() && (
            <p className="conquest-action-reason">{errorText(t, foundError, game)}</p>
          )}
          <div className="conquest-dialog-actions">
            <button type="button" className="conquest-button" onClick={onClose}>
              {t('conquest.partyDialog.cancel')}
            </button>
            <button type="submit" className="conquest-button" data-tone="primary" disabled={!!foundError}>
              {t('conquest.action.found')} · {t('conquest.action.cost', { cost: CONQUEST_COSTS.foundParty })}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
