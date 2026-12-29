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
import type { IconName } from '../../../components/Icon.js';
import { ActionButton } from '../ActionButton.js';
import { EffectChips } from '../EffectChips.js';
import { nationMarks } from '../labels.js';

interface EffectLine {
  when: 'now' | 'later' | 'perTurn';
  effects: NationalEffect;
}

const MEASURE_ICONS: Record<EconomicMeasure, IconName> = {
  raise_rates: 'trendUp',
  lower_rates: 'trendDown',
  raise_taxes: 'scroll',
  lower_taxes: 'heart',
  print_money: 'banknote',
  currency_controls: 'lock',
  subsidies: 'coins',
  public_works: 'building',
};

function EffectLines({ lines }: { lines: EffectLine[] }) {
  const { t } = useTranslation();
  return lines.map(({ when, effects }) => (
    <span key={when} className="measure-effects">
      <small>{t(`conquest.measures.${when}`)}</small>
      <EffectChips marks={nationMarks(t, effects)} />
    </span>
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
    <ActionButton game={game} action={{ type: 'economic_measure', measure }} icon={MEASURE_ICONS[measure]}>
      <strong>{t(`conquest.measure.${lifting ? 'lift_controls' : measure}`)}</strong>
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
    <ActionButton
      game={game}
      action={{ type: 'state_of_siege', active: !game.siege }}
      tone="war"
      icon="shield"
    >
      <strong>{t(game.siege ? 'conquest.siege.lift' : 'conquest.siege.declare')}</strong>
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

/** What only a president can order: economic measures and the state of siege. Folded, except where they have a tab of their own. */
export function MeasuresPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (!game.economy || !holdsPresidency(game)) return null;
  const hint = <p className="conquest-muted">{t('conquest.measures.hint', { turns: MEASURE_BILL_TURNS })}</p>;
  const orders = (
    <>
      {ECONOMIC_MEASURE_IDS.map((measure) => (
        <MeasureAction key={measure} game={game} measure={measure} />
      ))}
      <SiegeAction game={game} />
    </>
  );
  if (game.world)
    return (
      <>
        {hint}
        {orders}
      </>
    );
  return (
    <details className="conquest-measures">
      <summary className="conquest-button">{t('conquest.measures.title')}</summary>
      {hint}
      <div className="conquest-actionbar-grid">{orders}</div>
    </details>
  );
}
