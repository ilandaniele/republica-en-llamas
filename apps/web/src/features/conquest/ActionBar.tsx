import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AI_PARTIES,
  CONQUEST_COSTS,
  civilWarStrongholds,
  commandedProvinces,
  nextOffice,
} from '@republica/game-engine';
import type { AiPartyId, ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { PartyDialog } from './PartyDialog.js';
import { MeasuresPanel } from './national/MeasuresPanel.js';
import { PathPanel } from './PathPanel.js';
import { useConquestStore } from './conquestStore.js';
import { officeName, partyName } from './labels.js';

function AllianceAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const candidates = AI_PARTIES.filter(
    (party) => party !== game.player.party && !game.player.allies.includes(party),
  );
  const [ally, setAlly] = useState<AiPartyId>(candidates[0] ?? 'pj');
  const chosen = candidates.includes(ally) ? ally : (candidates[0] ?? ally);
  return (
    <div className="conquest-alliance">
      <label className="conquest-field conquest-field-inline">
        <span>{t('conquest.action.allyWith')}</span>
        <select value={chosen} onChange={(event) => setAlly(event.target.value as AiPartyId)}>
          {candidates.map((party) => (
            <option key={party} value={party}>
              {partyName(t, party, game)}
            </option>
          ))}
        </select>
      </label>
      <ActionButton game={game} action={{ type: 'alliance', party: chosen }} cost={CONQUEST_COSTS.alliance}>
        {t('conquest.action.alliance')}
      </ActionButton>
    </div>
  );
}

/** Lets a party below the presidency split the country and march on the capital. */
function CivilWarAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { party, status, office } = game.player;
  if (!game.warMode || !party || status !== 'active' || office === 'presidente') return null;
  return (
    <ActionButton game={game} action={{ type: 'civil_war' }} tone="war">
      {t('conquest.action.civilWar', { count: civilWarStrongholds(game).length })}
    </ActionButton>
  );
}

/** Career, security and war actions that do not depend on the selected province, plus ending the turn. */
export function ActionBar({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const endTurn = useConquestStore((s) => s.endTurn);
  const [choosingParty, setChoosingParty] = useState(false);
  const target = nextOffice(game.player.office);
  const leads = commandedProvinces(game).length > 0;
  return (
    <section className="conquest-actionbar" aria-label={t('conquest.hud.actions')}>
      <PathPanel game={game} />
      <div className="conquest-actionbar-grid">
        {!game.player.party && (
          <button
            type="button"
            className="conquest-button"
            data-tone="primary"
            onClick={() => setChoosingParty(true)}
          >
            {t('conquest.action.join')} / {t('conquest.action.found')}
          </button>
        )}
        <ActionButton game={game} action={{ type: 'fundraise' }}>
          {t('conquest.action.fundraise')}
        </ActionButton>
        {target && game.player.party && !game.player.candidacy && game.player.status === 'active' && (
          <ActionButton game={game} action={{ type: 'run_for_office' }}>
            {t('conquest.action.run', { office: officeName(t, target) })}
          </ActionButton>
        )}
        <ActionButton game={game} action={{ type: 'hire_security' }} cost={CONQUEST_COSTS.security}>
          {t('conquest.action.security')}
        </ActionButton>
        {leads && (
          <ActionButton
            game={game}
            action={{ type: 'develop_supplies' }}
            cost={CONQUEST_COSTS.supplies}
            tone="war"
          >
            {t('conquest.action.supplies')}
          </ActionButton>
        )}
        <CivilWarAction game={game} />
        {game.player.party && game.player.allies.length < 2 && <AllianceAction game={game} />}
      </div>
      <MeasuresPanel game={game} />
      <button
        type="button"
        className="conquest-button conquest-end-turn"
        data-tone="primary"
        disabled={!!game.pendingEvent || !!game.presidency?.cardId || game.isOver}
        onClick={endTurn}
      >
        {t('conquest.action.endTurn')}
      </button>
      {choosingParty && <PartyDialog game={game} onClose={() => setChoosingParty(false)} />}
    </section>
  );
}
