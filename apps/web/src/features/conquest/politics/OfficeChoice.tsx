import { useTranslation } from 'react-i18next';
import {
  CAREER_STAGE,
  RENOWN_REQUIRED,
  SEAT_THRESHOLD,
  careerStage,
  openOffices,
  projectElection,
} from '@republica/game-engine';
import type { ConquestOffice, ConquestState } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import type { IconName } from '../../../components/Icon.js';
import { ActionButton } from '../ActionButton.js';
import { officeName } from '../labels.js';

const OFFICE_ICONS: Partial<Record<ConquestOffice, IconName>> = {
  concejal: 'scroll',
  intendente: 'building',
  gobernador: 'mapPin',
  diputado: 'ballot',
  senador: 'scale',
  presidente: 'bank',
};

function OfficeButton({ game, office }: { game: ConquestState; office: ConquestOffice }) {
  const { t } = useTranslation();
  const { share, rival } = projectElection(game, office);
  const needed = SEAT_THRESHOLD[office];
  const isKnown = game.player.renown >= RENOWN_REQUIRED[office];
  const poll = {
    share: Math.round(share),
    needed: needed ?? Math.round(rival),
  };
  return (
    <ActionButton game={game} action={{ type: 'run_for_office', office }} icon={OFFICE_ICONS[office]}>
      <strong>{t('conquest.action.run', { office: officeName(t, office) })}</strong>
      <small>{t(`conquest.career.about.${office}`)}</small>
      {isKnown && <small>{t(`conquest.career.poll.${needed === undefined ? 'rival' : 'seat'}`, poll)}</small>}
    </ActionButton>
  );
}

/** Every office the player can stand for: the way up first, the ones they know folded away. */
export function OfficeChoice({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { player } = game;
  const offices = openOffices(player);
  const isAhead = (office: ConquestOffice) => CAREER_STAGE[office] >= careerStage(player);
  const ahead = offices.filter(isAhead);
  const behind = offices.filter((office) => !isAhead(office));
  return (
    <>
      {player.office !== 'civilian' && (
        <p className="career-warning">
          {t('conquest.career.risk', { office: officeName(t, player.office).toLowerCase() })}
        </p>
      )}
      {ahead.map((office) => (
        <OfficeButton key={office} game={game} office={office} />
      ))}
      {behind.length > 0 && (
        <details className="deck-fold">
          <summary className="conquest-button">
            <Icon name="arrowsHorizontal" />
            <span>
              <strong>{t('conquest.career.others')}</strong>
            </span>
          </summary>
          <div className="career-others">
            {behind.map((office) => (
              <OfficeButton key={office} game={game} office={office} />
            ))}
          </div>
        </details>
      )}
    </>
  );
}
