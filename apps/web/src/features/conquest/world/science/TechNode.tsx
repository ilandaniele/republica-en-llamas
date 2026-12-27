import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { INVENTED, scienceIncome, turnsToFinish } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { TechIcon } from './techIcons.js';
import { techState, turnsFor } from './techTree.js';
import type { PlacedTech } from './techTree.js';

/** Work done and the turn that is coming, as a ring around the drawing. */
function ProgressRing({ game, cost }: { game: ConquestState; cost: number }) {
  const { progress } = game.world!.research;
  const percent = (points: number) => Math.min(100, (points / cost) * 100);
  return (
    <svg className="science-ring" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="20" />
      <circle
        className="science-ring-next"
        cx="22"
        cy="22"
        r="20"
        pathLength={100}
        strokeDasharray={`${percent(progress + scienceIncome(game))} 100`}
      />
      {progress > 0 && (
        <circle
          className="science-ring-done"
          cx="22"
          cy="22"
          r="20"
          pathLength={100}
          strokeDasharray={`${percent(progress)} 100`}
        />
      )}
    </svg>
  );
}

export function TechNode({
  game,
  place: { technology, x, y },
  isSelected,
  isOnPath,
  onSelect,
}: {
  game: ConquestState;
  place: PlacedTech;
  isSelected: boolean;
  isOnPath: boolean;
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation();
  const { id, needs, cost } = technology;
  const state = techState(game, technology);
  const needed = needs.map((need) => t(`conquest.world.tech.${need}`)).join(', ');
  return (
    <button
      type="button"
      className="science-node"
      data-state={state}
      data-path={isOnPath}
      aria-pressed={isSelected}
      style={{ '--x': `${x}%`, '--y': `${y}rem` } as CSSProperties}
      onClick={() => onSelect(id)}
    >
      <span className="science-badge">
        <TechIcon id={id} />
        {state === 'current' && <ProgressRing game={game} cost={cost} />}
      </span>
      <span className="science-node-text">
        <span className="science-node-name">{t(`conquest.world.tech.${id}`)}</span>
        <span className="science-node-state">
          {state === 'done' && <Icon name="check" />}
          {(state === 'locked' || state === 'future') && <Icon name="lock" />}
          <span className={state === 'done' ? undefined : 'sr-only'}>
            {t(`conquest.world.science.state.${state}`)}{' '}
          </span>
          {state === 'future' && t('conquest.world.science.inventedIn', { year: INVENTED[id] })}
          {state === 'current' && t('conquest.world.science.turnsLeft', { count: turnsToFinish(game)! })}
          {(state === 'open' || state === 'locked') &&
            t('conquest.world.science.turns', { count: turnsFor(game, technology) })}
        </span>
        {state === 'locked' && (
          <span className="science-node-needs">
            {t('conquest.world.science.needsShort', { list: needed })}
          </span>
        )}
      </span>
    </button>
  );
}
