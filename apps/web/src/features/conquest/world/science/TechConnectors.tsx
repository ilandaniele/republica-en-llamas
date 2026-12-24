import { hasTech } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { CONNECTORS, TREE_HEIGHT } from './techTree.js';
import type { Connector } from './techTree.js';

const DEPTH = { locked: 0, done: 1, path: 2 };

function connectorState(
  game: ConquestState,
  { from, to }: Connector,
  path: ReadonlySet<string>,
): keyof typeof DEPTH {
  if (path.has(to)) return 'path';
  return hasTech(game, from) ? 'done' : 'locked';
}

/** What each technology needs, drawn as lines; the way to the chosen one stands out. */
export function TechConnectors({ game, path }: { game: ConquestState; path: ReadonlySet<string> }) {
  const lines = CONNECTORS.map((line) => ({ ...line, state: connectorState(game, line, path) })).sort(
    (a, b) => DEPTH[a.state] - DEPTH[b.state],
  );
  return (
    <svg
      className="science-lines"
      viewBox={`0 0 100 ${TREE_HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {lines.map(({ from, to, d, state }) => (
        <path key={`${from}-${to}`} d={d} data-state={state} />
      ))}
    </svg>
  );
}
