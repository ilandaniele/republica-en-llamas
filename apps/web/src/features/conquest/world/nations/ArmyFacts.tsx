import { useTranslation } from 'react-i18next';
import { GEAR, arsenalOf } from '@republica/game-engine';
import type { FieldUnitType, Gear } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';

const CARRIED_BY: Record<Gear, FieldUnitType> = {
  rifle: 'infantry',
  tank: 'armor',
  howitzer: 'artillery',
  warship: 'warship',
  submarine: 'submarine',
  drone: 'drone',
};

/** A country's army: one icon for each thing it carries, and the names on demand. */
export function ArmyFacts({ nation }: { nation: string }) {
  const { t } = useTranslation();
  const arsenal = arsenalOf(nation);
  if (!arsenal) return null;
  const carried = GEAR.filter((kind) => arsenal[kind]);
  return (
    <details className="nations-army">
      <summary>
        <span>{arsenal.army}</span>
        <span className="nations-army-icons">
          {carried.map((kind) => (
            <UnitIcon key={kind} kind={CARRIED_BY[kind]} size={20} />
          ))}
        </span>
        <Icon name="chevronRight" />
      </summary>
      <dl>
        {carried.map((kind) => (
          <div key={kind}>
            <dt>
              <UnitIcon kind={CARRIED_BY[kind]} size={22} />
              <span className="sr-only">{t(`conquest.world.gear.${kind}`)}</span>
            </dt>
            <dd>{arsenal[kind]}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
