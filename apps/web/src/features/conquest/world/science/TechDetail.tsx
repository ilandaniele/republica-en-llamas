import { useTranslation } from 'react-i18next';
import { INVENTED, hasTech, holdsPresidency, technologyOf, turnsToFinish } from '@republica/game-engine';
import type { ConquestState, Technology } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { nationChips } from '../../labels.js';
import { OrderButton } from '../OrderButton.js';
import { TechIcon } from './techIcons.js';
import { techState, turnsFor } from './techTree.js';

function TechGains({ technology: { once, perTurn, unlocks } }: { technology: Technology }) {
  const { t } = useTranslation();
  const gains = [
    { key: 'unlocks', list: (unlocks ?? []).map((unit) => t(`conquest.world.unit.${unit}`)) },
    { key: 'once', list: once ? nationChips(t, once) : [] },
    { key: 'perTurn', list: perTurn ? nationChips(t, perTurn) : [] },
  ].filter(({ list }) => list.length);
  return gains.map(({ key, list }) => (
    <div key={key}>
      <dt>{t(`conquest.world.science.${key}`)}</dt>
      <dd>{list.join(', ')}</dd>
    </div>
  ));
}

function TechNeeds({
  game,
  needs,
  onSelect,
}: {
  game: ConquestState;
  needs: readonly string[];
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="science-needs">
      <h4>{t('conquest.world.science.needs')}</h4>
      {needs.length ? (
        <ul>
          {needs.map((need) => (
            <li key={need}>
              <button type="button" data-done={hasTech(game, need)} onClick={() => onSelect(need)}>
                <TechIcon id={need} />
                <span>{t(`conquest.world.tech.${need}`)}</span>
                <Icon name={hasTech(game, need) ? 'check' : 'lock'} />
                <span className="sr-only">
                  {t(`conquest.world.science.state.${techState(game, technologyOf(need))}`)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t('conquest.world.science.needsNothing')}</p>
      )}
    </div>
  );
}

/** Everything about the chosen technology, with the one order it takes. */
export function TechDetail({
  game,
  id,
  onSelect,
}: {
  game: ConquestState;
  id: string;
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation();
  const technology = technologyOf(id);
  const state = techState(game, technology);
  const isPending = state === 'open' || state === 'locked';
  const { current, progress } = game.world!.research;
  const isSwitch = state === 'open' && current !== null && progress > 0;
  return (
    <section className="science-detail" aria-labelledby="science-detail-title" data-state={state}>
      <header>
        <span className="science-badge">
          <TechIcon id={id} />
        </span>
        <div>
          <h3 id="science-detail-title">{t(`conquest.world.tech.${id}`)}</h3>
          <p>
            {state === 'future'
              ? t('conquest.world.science.inventedIn', { year: INVENTED[id] })
              : t(`conquest.world.science.state.${state}`)}
          </p>
        </div>
      </header>
      <p className="science-detail-hint">{t(`conquest.world.techHint.${id}`)}</p>
      <dl className="science-facts">
        <TechGains technology={technology} />
        <div className="science-fact-cost">
          <dt>{t('conquest.world.science.cost')}</dt>
          <dd>{t('conquest.world.science.costValue', { cost: technology.cost })}</dd>
        </div>
        {(isPending || state === 'current') && (
          <div className="science-fact-cost">
            <dt>{t('conquest.world.science.pace')}</dt>
            <dd>
              {isPending
                ? t('conquest.world.science.turns', { count: turnsFor(game, technology) })
                : t('conquest.world.science.turnsLeft', { count: turnsToFinish(game)! })}
            </dd>
          </div>
        )}
      </dl>
      <TechNeeds game={game} needs={technology.needs} onSelect={onSelect} />
      {isPending && holdsPresidency(game) && (
        <div className="science-order">
          <OrderButton game={game} action={{ type: 'research', tech: id }} tone="primary">
            {t('conquest.world.science.research')}
          </OrderButton>
          {isSwitch && <p>{t('conquest.world.science.switchNote')}</p>}
        </div>
      )}
    </section>
  );
}
