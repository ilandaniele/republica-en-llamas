import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AI_PARTIES, ALLIANCE_TERMS } from '@republica/game-engine';
import type { AiPartyId, AllianceTerms, ConquestState } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { useConquestPlay } from '../conquestPlay.js';
import { partyName } from '../labels.js';

const TERMS = Object.keys(ALLIANCE_TERMS) as AllianceTerms[];

/** Signs an alliance with an established party, on one of two sets of terms. */
export function AllianceAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { errorOf } = useConquestPlay();
  const isTaken = (party: AiPartyId) => errorOf(game, { type: 'alliance', party }) === 'party_taken';
  const candidates = AI_PARTIES.filter(
    (party) => party !== game.player.party && !game.player.allies.includes(party) && !isTaken(party),
  );
  const [ally, setAlly] = useState<AiPartyId>(candidates[0] ?? 'pj');
  const [terms, setTerms] = useState<AllianceTerms>('program');
  const chosen = candidates.includes(ally) ? ally : (candidates[0] ?? ally);
  const { cost, upkeep } = ALLIANCE_TERMS[terms];
  if (!candidates.length) return null;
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
      <label className="conquest-field conquest-field-inline">
        <span>{t('conquest.pact.terms')}</span>
        <select value={terms} onChange={(event) => setTerms(event.target.value as AllianceTerms)}>
          {TERMS.map((option) => (
            <option key={option} value={option}>
              {t(`conquest.pact.${option}`)}
            </option>
          ))}
        </select>
      </label>
      <p className="conquest-muted">
        {t(`conquest.pact.${terms}Hint`, { upkeep })} {t('conquest.pact.risk')}
      </p>
      <ActionButton game={game} action={{ type: 'alliance', party: chosen, terms }} cost={cost}>
        {t('conquest.action.alliance')}
      </ActionButton>
    </div>
  );
}
