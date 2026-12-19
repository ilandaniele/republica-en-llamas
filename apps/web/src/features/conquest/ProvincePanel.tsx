import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CONQUEST_COSTS, CONQUEST_PARTIES, commandedProvinces } from '@republica/game-engine';
import type { ConquestProvince, ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { partyName, provinceName } from './labels.js';
import { partyColor } from './palette.js';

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
  value,
  max = 100,
  danger,
}: {
  label: string;
  value: number;
  max?: number;
  danger?: boolean;
}) {
  return (
    <div className="conquest-meter" data-danger={danger}>
      <div className="conquest-meter-row">
        <span>{label}</span>
        <span className="tabular-nums">{Math.round(value)}</span>
      </div>
      <div
        className="conquest-meter-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
      >
        <span className="conquest-meter-fill" style={{ transform: `scaleX(${value / max})` }} />
      </div>
    </div>
  );
}

function MoveTroops({ game, province }: { game: ConquestState; province: ConquestProvince }) {
  const { t } = useTranslation();
  const [target, setTarget] = useState(province.adjacent[0]!);
  const available = Math.max(1, province.troops - 1);
  const [amount, setAmount] = useState<number | null>(null);
  const safeAmount = Math.min(amount ?? available, available);
  return (
    <fieldset className="conquest-move">
      <legend>{t('conquest.action.move')}</legend>
      <label>
        <span>{t('conquest.panel.moveTo')}</span>
        <select value={target} onChange={(event) => setTarget(event.target.value)}>
          {province.adjacent.map((id) => (
            <option key={id} value={id}>
              {provinceName(id)} · {t(`conquest.force.${game.provinces[id]!.force}`)} ·{' '}
              {game.provinces[id]!.troops}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>
          {t('conquest.panel.amount')}: <strong className="tabular-nums">{safeAmount}</strong>
        </span>
        <input
          type="range"
          min={1}
          max={available}
          value={safeAmount}
          onChange={(event) => setAmount(Number(event.target.value))}
        />
      </label>
      <ActionButton
        game={game}
        action={{ type: 'move_troops', from: province.id, to: target, amount: safeAmount }}
        tone="war"
      >
        {t('conquest.action.move')}
      </ActionButton>
    </fieldset>
  );
}

function ProvinceActions({ game, province }: { game: ConquestState; province: ConquestProvince }) {
  const { t } = useTranslation();
  const commanded = commandedProvinces(game).includes(province.id);
  return (
    <div className="conquest-panel-actions">
      <ActionButton game={game} action={{ type: 'militate', province: province.id }}>
        {t('conquest.action.militate')}
      </ActionButton>
      {game.player.candidacy && (
        <ActionButton
          game={game}
          action={{ type: 'campaign', province: province.id }}
          cost={CONQUEST_COSTS.campaign}
        >
          {t('conquest.action.campaign')}
        </ActionButton>
      )}
      {commanded && (
        <ActionButton
          game={game}
          action={{ type: 'train_troops', province: province.id }}
          cost={CONQUEST_COSTS.train}
          tone="war"
        >
          {t('conquest.action.train')}
        </ActionButton>
      )}
      {commanded && province.troops > 1 && <MoveTroops key={province.id} game={game} province={province} />}
    </div>
  );
}

/** Side panel on desktop, bottom sheet on phones: the selected province and what you can do there. */
export function ProvincePanel({
  game,
  id,
  onClose,
}: {
  game: ConquestState;
  id: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const province = game.provinces[id]!;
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
        <button
          type="button"
          className="conquest-icon-button"
          onClick={onClose}
          aria-label={t('conquest.panel.close')}
        >
          <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
            <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </header>
      <SupportBars game={game} province={province} />
      <Meter label={t('conquest.panel.unrest')} value={province.unrest} danger={province.unrest >= 60} />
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
      {!game.isOver && <ProvinceActions game={game} province={province} />}
    </aside>
  );
}
