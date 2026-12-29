import { useTranslation } from 'react-i18next';
import {
  CONQUEST_COSTS,
  CONQUEST_PARTIES,
  CONQUEST_PATH_COSTS,
  crimeLevel,
  gripIn,
  hasSayIn,
  provinceCrime,
  raisableTypes,
  unrestLevel,
} from '@republica/game-engine';
import type { ConquestProvince, ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { CloseButton } from './CloseButton.js';
import { DutyAction } from './DutyAction.js';
import { ProtestActions } from './national/ProtestActions.js';
import { ProvincePolitics } from './politics/ProvincePolitics.js';
import { partyName, provinceName } from './labels.js';
import { SpentActions } from './OutcomeNotice.js';
import { SignatureAction } from './trades/SignatureAction.js';
import { TroopOrders } from './orders/TroopOrders.js';
import { isDangerous } from './world/crime.js';
import { useWorldStore } from './world/worldStore.js';
import { partyColor } from '../../components/country-map/palette.js';

function SupportBars({ game, province }: { game: ConquestState; province: ConquestProvince }) {
  const { t } = useTranslation();
  const parties = CONQUEST_PARTIES.filter((party) => party !== 'player' || game.playerParty)
    .slice()
    .sort((a, b) => province.support[b] - province.support[a]);
  return (
    <div>
      <h3 className="conquest-panel-heading">{t('conquest.panel.support')}</h3>
      <ul className="conquest-support">
        {parties.map((party) => (
          <li key={party} data-party={party}>
            <span className="conquest-support-name">{partyName(t, party, game)}</span>
            <span className="conquest-support-track" aria-hidden="true">
              <span
                className="conquest-support-fill"
                style={{
                  transform: `scaleX(${province.support[party] / 100})`,
                  background: partyColor(party, game),
                }}
              />
            </span>
            <span className="conquest-support-value">{province.support[party].toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Meter({
  label,
  level,
  value,
  max = 100,
  danger,
}: {
  label: string;
  /** The figure in a word. */
  level: string;
  value: number;
  max?: number;
  danger?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div className="conquest-meter" data-danger={danger}>
      <div className="conquest-meter-row">
        <span>{label}</span>
        <span className="tabular-nums">{t('conquest.help.scale', { level, value: Math.round(value) })}</span>
      </div>
      <div
        className="conquest-meter-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        aria-valuetext={t('conquest.help.scale', { level, value: Math.round(value) })}
      >
        <span className="conquest-meter-fill" style={{ transform: `scaleX(${value / max})` }} />
      </div>
    </div>
  );
}

/** Whoever sells on the corners of a province and charges for looking after them, without ruling it. */
function GangPresence({ game, id }: { game: ConquestState; id: string }) {
  const { t } = useTranslation();
  const groups = [game.world?.rival, game.world?.group].filter((group) => gripIn(group, id) > 0);
  return groups.map((group) => (
    <p key={group!.name} className="conquest-muted">
      {t(`conquest.world.group.grip.${gripIn(group, id)}`, { name: group!.name })}
    </p>
  ));
}

function ProvinceActions({ game, province }: { game: ConquestState; province: ConquestProvince }) {
  const { t } = useTranslation();
  const open = useWorldStore((s) => s.open);
  const { path, rank } = game.player;
  return (
    <div className="conquest-panel-actions">
      <SpentActions actionPoints={game.actionPoints} />
      <ProtestActions game={game} province={province} />
      <DutyAction game={game} province={province} />
      {game.player.party && !game.household && (
        <ActionButton game={game} action={{ type: 'militate', province: province.id }}>
          {t('conquest.action.militate')}
        </ActionButton>
      )}
      {game.player.candidacy && (
        <ActionButton
          game={game}
          action={{ type: 'campaign', province: province.id }}
          cost={CONQUEST_COSTS.campaign}
        >
          {t('conquest.action.campaign')}
        </ActionButton>
      )}
      <ProvincePolitics game={game} province={province} />
      {path === 'business' && rank >= 1 && (
        <ActionButton
          game={game}
          action={{ type: 'invest', province: province.id }}
          cost={CONQUEST_PATH_COSTS.invest}
        >
          {t('conquest.action.invest')}
        </ActionButton>
      )}
      {path === 'spy' && rank >= 1 && (
        <ActionButton game={game} action={{ type: 'spy_on', province: province.id }}>
          {t('conquest.action.spyOn')}
        </ActionButton>
      )}
      <SignatureAction game={game} province={province.id} />
      {game.world && hasSayIn(game, 'forces') && raisableTypes(game, province.id).length > 0 && (
        <button type="button" className="conquest-button" onClick={() => open('forces')}>
          {t('conquest.play.recruitHere')}
        </button>
      )}
      <TroopOrders key={province.id} game={game} province={province} />
    </div>
  );
}

/** Side panel on desktop, bottom sheet on phones: the selected province and what you can do there. */
export function ProvincePanel({
  game,
  planned = game.isOver ? null : game,
  id,
  onClose,
}: {
  game: ConquestState;
  /** What the next order starts from, when some are already planned; null once none can be given. */
  planned?: ConquestState | null;
  id: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const province = game.provinces[id]!;
  const level = unrestLevel(province);
  const crime = provinceCrime(game, id);
  return (
    <aside className="conquest-panel" aria-labelledby="conquest-panel-title">
      <header className="conquest-panel-header">
        <div>
          <h2 id="conquest-panel-title" className="conquest-panel-title">
            {provinceName(id)}
          </h2>
          <p className="conquest-panel-sub">
            <span
              className="conquest-swatch"
              style={{ background: partyColor(province.governor, game) }}
              aria-hidden="true"
            />
            {t('conquest.panel.governor')}: {partyName(t, province.governor, game)}
            {game.player.home === id && <span className="conquest-tag">{t('conquest.panel.home')}</span>}
          </p>
        </div>
        <CloseButton label={t('conquest.panel.close')} onClick={onClose} />
      </header>
      <SupportBars game={game} province={province} />
      <Meter
        label={t('conquest.panel.unrest')}
        level={t(`conquest.unrest.${level}`)}
        value={province.unrest}
        danger={level === 'riot' || level === 'revolt'}
      />
      <Meter
        label={t('conquest.crime.title')}
        level={t(`conquest.crime.level.${crimeLevel(crime)}`)}
        value={crime}
        danger={isDangerous(crime)}
      />
      <GangPresence game={game} id={id} />
      {game.warMode && (
        <dl className="conquest-facts">
          <div>
            <dt>{t('conquest.panel.force')}</dt>
            <dd data-force={province.force}>{t(`conquest.force.${province.force}`)}</dd>
          </div>
          <div>
            <dt>{t('conquest.panel.troops')}</dt>
            <dd className="tabular-nums">{province.troops}</dd>
          </div>
        </dl>
      )}
      {planned && <ProvinceActions game={planned} province={planned.provinces[id]!} />}
    </aside>
  );
}
