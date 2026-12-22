import { useTranslation } from 'react-i18next';
import { AI_PARTIES, GOVERNMENT_PROGRAMS, currentGovernment } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { nationChips, partyName } from '../labels.js';
import { partyColor } from '../../../components/country-map/palette.js';

interface GovernmentLineProps {
  game: ConquestState;
  /** Off when another player governs: their orders move the country, not a party's programme. */
  hasProgram?: boolean;
}

/** Who governs the country and what their programme does to it every turn. */
export function GovernmentLine({ game, hasProgram = true }: GovernmentLineProps) {
  const { t } = useTranslation();
  const government = currentGovernment(game);
  if (!government) return null;
  const party = partyName(t, government.party, game);
  if (government.isPlayer) {
    return <p className="conquest-hud-line">{t('conquest.government.you', { party })}</p>;
  }
  const ruling = AI_PARTIES.find((id) => id === government.party)!;
  return (
    <p className="conquest-hud-line">
      <span
        className="conquest-swatch conquest-swatch-inline"
        style={{ background: partyColor(ruling, game) }}
        aria-hidden="true"
      />
      {t('conquest.government.rules', { name: government.name, party })}
      {hasProgram &&
        ` · ${t('conquest.government.effects', {
          effects: nationChips(t, GOVERNMENT_PROGRAMS[ruling]).join(', '),
        })}`}
    </p>
  );
}
