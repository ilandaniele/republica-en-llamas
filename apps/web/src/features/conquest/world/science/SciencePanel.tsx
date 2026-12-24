import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { TECHNOLOGIES, openTechnologies } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ResearchStatus } from './ResearchStatus.js';
import { TechConnectors } from './TechConnectors.js';
import { TechDetail } from './TechDetail.js';
import { TechNode } from './TechNode.js';
import { BRANCHES, NODE_HEIGHT, NODE_WIDTH, TREE_HEIGHT, branchTop, pathTo, placedIn } from './techTree.js';
import '../orders.css';
import './science.css';
import './techDetail.css';

const TREE_SIZE = {
  '--tree-height': `${TREE_HEIGHT}rem`,
  '--node-width': `${NODE_WIDTH}%`,
  '--node-height': `${NODE_HEIGHT}rem`,
} as CSSProperties;

/** The technology tree: the president directs it, everyone else follows it. */
export function SciencePanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<string | null>(null);
  const selected =
    picked ?? game.world!.research.current ?? (openTechnologies(game)[0] ?? TECHNOLOGIES[0]!).id;
  const path = useMemo(() => pathTo(selected), [selected]);
  return (
    <div className="science-panel world-orders">
      <div className="science-layout">
        <ResearchStatus game={game} />
        <div
          className="science-tree"
          role="group"
          aria-label={t('conquest.world.science.tree')}
          style={TREE_SIZE}
        >
          <TechConnectors game={game} path={path} />
          {BRANCHES.map((branch) => (
            <section
              key={branch}
              className="science-branch"
              aria-labelledby={`science-branch-${branch}`}
              style={{ '--y': `${branchTop(branch)}rem` } as CSSProperties}
            >
              <h4 id={`science-branch-${branch}`}>{t(`conquest.world.branch.${branch}`)}</h4>
              {placedIn(branch).map((place) => (
                <TechNode
                  key={place.technology.id}
                  game={game}
                  place={place}
                  isSelected={place.technology.id === selected}
                  isOnPath={path.has(place.technology.id)}
                  onSelect={setPicked}
                />
              ))}
            </section>
          ))}
        </div>
        <TechDetail game={game} id={selected} onSelect={setPicked} />
      </div>
    </div>
  );
}

export default SciencePanel;
