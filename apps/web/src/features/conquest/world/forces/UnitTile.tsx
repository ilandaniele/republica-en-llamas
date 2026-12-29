import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_STRENGTH, UNIT_PROFILES } from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { unitName } from '../unitNames.js';
import { healthOf } from './health.js';

const STEPS = [1, 2, 3] as const;

/** How many of the three marks of movement a unit has left: one while it can still take a step. */
const stepsLeft = (moves: number, max: number) =>
  moves > 0 ? Math.max(1, Math.round((moves / max) * STEPS.length)) : 0;

/** One unit as a piece of a strategy game: its drawing, its life and the steps it has left. */
export function UnitTile({
  game,
  unit,
  isChosen,
  isNew,
  onChoose,
}: {
  game: ConquestState;
  unit: FieldUnit;
  isChosen: boolean;
  isNew: boolean;
  onChoose: (id: number) => void;
}) {
  const { t } = useTranslation();
  const { id, type, side, strength, moves, target } = unit;
  const max = UNIT_PROFILES[type].moves;
  const health = healthOf(strength);
  const left = stepsLeft(moves, max);
  const reading = [
    unitName(t, game, unit),
    t('conquest.world.ui.strengthOf', { strength, max: MAX_STRENGTH }),
    t(`conquest.world.forces.health.${health}`),
    t('conquest.world.forces.movesOf', { moves, max }),
    ...(target === undefined ? [] : [t('conquest.world.forces.onTheWay')]),
  ].join('. ');
  return (
    <li data-new={isNew}>
      <button
        type="button"
        className="forces-tile"
        data-side={side}
        data-health={health}
        aria-pressed={isChosen}
        aria-label={reading}
        onClick={() => onChoose(id)}
      >
        <span className="forces-icon">
          <UnitIcon kind={type} size={28} />
        </span>
        {target !== undefined && <Icon name="flag" className="forces-tile-flag" />}
        <span className="forces-tile-figures">
          <span className="forces-steps">
            {STEPS.map((step) => (
              <span key={step} data-left={step <= left}>
                <Icon name="chevronRight" />
              </span>
            ))}
          </span>
          <span className="forces-life-figure">
            <Icon name="heart" />
            {strength}
          </span>
        </span>
        <span className="forces-life">
          <span style={{ '--left': strength / MAX_STRENGTH } as CSSProperties} />
        </span>
      </button>
    </li>
  );
}
