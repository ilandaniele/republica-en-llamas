import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AI_PARTIES, ALLIANCE_TERMS, existsIn } from '@republica/game-engine';
import type { AiPartyId, AllianceTerms, ConquestState } from '@republica/game-engine';
import { partyColor } from '../../../components/country-map/palette.js';
import { ActionButton } from '../ActionButton.js';
import { useConquestPlay } from '../conquestPlay.js';
import { partyName } from '../labels.js';

const TERMS = Object.keys(ALLIANCE_TERMS) as AllianceTerms[];

function ChoiceRow<Id extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: Id; name: ReactNode }[];
  value: Id;
  onChange: (id: Id) => void;
}) {
  return (
    <div className="choice-row" role="group" aria-label={label}>
      {options.map(({ id, name }) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}

/** Signs an alliance with an established party, on one of two sets of terms. */
export function AllianceAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { errorOf } = useConquestPlay();
  const isTaken = (party: AiPartyId) => errorOf(game, { type: 'alliance', party }) === 'party_taken';
  const candidates = AI_PARTIES.filter(
    (party) =>
      existsIn(game, party) &&
      party !== game.player.party &&
      !game.player.allies.includes(party) &&
      !isTaken(party),
  );
  const [ally, setAlly] = useState<AiPartyId>(candidates[0] ?? 'pj');
  const [terms, setTerms] = useState<AllianceTerms>('program');
  const chosen = candidates.includes(ally) ? ally : (candidates[0] ?? ally);
  const { cost, upkeep } = ALLIANCE_TERMS[terms];
  if (!candidates.length) return null;
  return (
    <div className="conquest-alliance">
      <ChoiceRow
        label={t('conquest.action.allyWith')}
        value={chosen}
        onChange={setAlly}
        options={candidates.map((party) => ({
          id: party,
          name: (
            <>
              <span className="conquest-swatch" style={{ background: partyColor(party, game) }} />
              {partyName(t, party, game)}
            </>
          ),
        }))}
      />
      <ChoiceRow
        label={t('conquest.pact.terms')}
        value={terms}
        onChange={setTerms}
        options={TERMS.map((option) => ({ id: option, name: t(`conquest.pact.${option}`) }))}
      />
      <ActionButton
        game={game}
        action={{ type: 'alliance', party: chosen, terms }}
        cost={cost}
        icon="handshake"
      >
        <strong>{t('conquest.play.allyWith', { party: partyName(t, chosen, game) })}</strong>
        <small>{t(`conquest.pact.${terms}Hint`, { upkeep })}</small>
      </ActionButton>
    </div>
  );
}
