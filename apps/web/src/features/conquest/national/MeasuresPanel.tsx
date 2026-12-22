import { useTranslation } from 'react-i18next';
import {
  CONTROLS_UPKEEP,
  ECONOMIC_MEASURES,
  ECONOMIC_MEASURE_IDS,
  LIFT_CONTROLS,
  MEASURE_BILL_TURNS,
  SIEGE_DECLARED,
  SIEGE_UPKEEP,
  holdsPresidency,
  measureCooldown,
} from '@republica/game-engine';
import type { ConquestState, EconomicMeasure, NationalEffect } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { nationChips } from '../labels.js';

interface EffectLine {
  when: 'now' | 'later' | 'perTurn';
  effects: NationalEffect;
}

function EffectLines({ lines }: { lines: EffectLine[] }) {
  const { t } = useTranslation();
  return lines.map(({ when, effects }) => (
    <small key={when} className="conquest-action-effects">
      {t(`conquest.measures.${when}`, { effects: nationChips(t, effects).join(' · ') })}
    </small>
  ));
}

function measureLines(measure: EconomicMeasure, lifting: boolean): EffectLine[] {
  if (lifting) return [{ when: 'now', effects: LIFT_CONTROLS }];
  const { now, later } = ECONOMIC_MEASURES[measure];
  return measure === 'currency_controls'
    ? [
        { when: 'now', effects: now },
        { when: 'perTurn', effects: CONTROLS_UPKEEP },
      ]
    : [
        { when: 'now', effects: now },
        { when: 'later', effects: later },
      ];
}

function MeasureAction({ game, measure }: { game: ConquestState; measure: EconomicMeasure }) {
  const { t } = useTranslation();
  const lifting = measure === 'currency_controls' && !!game.economy?.controls;
  const wait = measureCooldown(game, measure);
  return (
    <ActionButton game={game} action={{ type: 'economic_measure', measure }}>
      {t(`conquest.measure.${lifting ? 'lift_controls' : measure}`)}
      {wait > 0 ? (
        <small className="conquest-action-effects">
          {t('conquest.measures.wait', { turn: game.turn + wait })}
        </small>
      ) : (
        <EffectLines lines={measureLines(measure, lifting)} />
      )}
    </ActionButton>
  );
}

function SiegeAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  return (
    <ActionButton game={game} action={{ type: 'state_of_siege', active: !game.siege }} tone="war">
      {t(game.siege ? 'conquest.siege.lift' : 'conquest.siege.declare')}
      {!game.siege && (
        <EffectLines
          lines={[
            { when: 'now', effects: SIEGE_DECLARED },
            { when: 'perTurn', effects: SIEGE_UPKEEP },
          ]}
        />
      )}
    </ActionButton>
  );
}

/** What only a president can order: economic measures and the state of siege, folded until opened. */
export function MeasuresPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (!game.economy || !holdsPresidency(game)) return null;
  return (
    <details className="conquest-measures">
      <summary className="conquest-button">{t('conquest.measures.title')}</summary>
      <p className="conquest-muted">{t('conquest.measures.hint', { turns: MEASURE_BILL_TURNS })}</p>
      <div className="conquest-actionbar-grid">
        {ECONOMIC_MEASURE_IDS.map((measure) => (
          <MeasureAction key={measure} game={game} measure={measure} />
        ))}
        <SiegeAction game={game} />
      </div>
    </details>
  );
}
