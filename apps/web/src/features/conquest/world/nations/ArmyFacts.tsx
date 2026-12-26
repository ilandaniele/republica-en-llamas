import { useTranslation } from 'react-i18next';
import { GEAR, arsenalOf } from '@republica/game-engine';

/** What a country's army is called and what it carries. */
export function ArmyFacts({ nation }: { nation: string }) {
  const { t } = useTranslation();
  const arsenal = arsenalOf(nation);
  if (!arsenal) return null;
  return (
    <section>
      <h4>{arsenal.army}</h4>
      <dl className="nations-facts">
        {GEAR.filter((kind) => arsenal[kind]).map((kind) => (
          <div key={kind}>
            <dt>{t(`conquest.world.gear.${kind}`)}</dt>
            <dd>{arsenal[kind]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
