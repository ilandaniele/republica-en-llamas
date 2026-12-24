import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ASSASSINATION_THRESHOLD,
  HISTORICAL_SCENARIOS,
  conquestYear,
  projectElection,
  turnActions,
  turnPoints,
  turnsUntilElection,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { officeName, partyName } from './labels.js';
import { partyColor } from '../../components/country-map/palette.js';
import { PartyEmblem } from './politics/emblem/PartyEmblem.js';
import { useEmblemStore } from './politics/emblem/emblemStore.js';
import { GovernmentLine } from './politics/GovernmentLine.js';

function Stat({ label, value, alert }: { label: string; value: string | number; alert?: boolean }) {
  return (
    <div className="conquest-stat" data-alert={alert}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

/** When the next election comes and how the player's candidacy looks. */
export function ElectionLine({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { candidacy, status } = game.player;
  if (status === 'resistance') return <p className="conquest-hud-line">{t('conquest.hud.resistance')}</p>;
  const until = turnsUntilElection(game);
  const projection = candidacy ? projectElection(game, candidacy) : null;
  return (
    <p className="conquest-hud-line">
      {until === 0 ? t('conquest.hud.electionNow') : t('conquest.hud.electionIn', { count: until })}
      {candidacy && projection && (
        <>
          {' · '}
          {t('conquest.hud.candidacy', { office: officeName(t, candidacy) })}
          {' · '}
          <span data-winning={projection.won}>
            {t('conquest.hud.projection', { share: projection.share, rival: projection.rival })}
          </span>
        </>
      )}
    </p>
  );
}

/** The player's party at a glance: its colour, or the emblem of a party they founded. */
export function PartyMark({ game }: { game: ConquestState }) {
  const emblem = useEmblemStore((s) => s.emblem);
  const { party } = game.player;
  if (!party) return null;
  const color = partyColor(party, game);
  if (party === 'player' && emblem) return <PartyEmblem emblem={emblem} color={color} />;
  return <span className="conquest-swatch" style={{ background: color }} aria-hidden="true" />;
}

/** Turn, score and personal resources, always visible above the map. */
export function ConquestHud({ game, hasProgram = true }: ComponentProps<typeof GovernmentLine>) {
  const { t } = useTranslation();
  const { player } = game;
  const isVoter = !!game.household;
  const lowSecurity = !isVoter && player.security < ASSASSINATION_THRESHOLD;
  const points = turnPoints(game);
  const year = conquestYear(game);
  return (
    <header className="conquest-hud">
      <div className="conquest-hud-top">
        <h1 className="conquest-hud-title">
          {t('conquest.hud.turn', { turn: game.turn, limit: game.turnLimit })}
        </h1>
        {game.scenarioId && year !== null && (
          <p className="conquest-hud-era">
            {t('conquest.hud.era', { year, label: t(HISTORICAL_SCENARIOS[game.scenarioId].labelKey) })}
          </p>
        )}
        <p className="conquest-hud-identity">
          <PartyMark game={game} />
          <span>
            {player.name} ·{' '}
            {isVoter
              ? t('conquest.mode.voter')
              : `${officeName(t, player.office)} · ${partyName(t, player.party, game)}`}
          </span>
        </p>
      </div>
      <dl className="conquest-stats">
        <Stat label={t('conquest.hud.score')} value={game.score} />
        <Stat label={t('conquest.hud.actions')} value={`${game.actionPoints}/${turnActions(game)}`} />
        <Stat label={t('conquest.hud.funds')} value={player.funds} />
        <Stat label={t('conquest.hud.renown')} value={player.renown} />
        {!isVoter && <Stat label={t('conquest.hud.security')} value={player.security} alert={lowSecurity} />}
        {game.warMode && <Stat label={t('conquest.hud.supplies')} value={player.supplies} />}
      </dl>
      <GovernmentLine game={game} hasProgram={hasProgram} />
      <ElectionLine game={game} />
      {points > 0 && <p className="conquest-hud-line">{t('conquest.hud.pointsPerTurn', { points })}</p>}
      {lowSecurity && !game.isOver && (
        <p className="conquest-hud-warning" role="status">
          {t('conquest.hud.securityLow')}
        </p>
      )}
    </header>
  );
}
