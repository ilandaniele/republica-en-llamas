import { useTranslation } from 'react-i18next';
import { commandsUnit, holdsPresidency, openTechnologies } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import type { IconName } from '../../../components/Icon.js';
import { hasFreshNews } from './paper/frontPage.js';
import { WORLD_PANELS, useWorldStore } from './worldStore.js';
import type { WorldPanelId } from './worldStore.js';
import './worldMenu.css';

const ICONS: Record<WorldPanelId, IconName> = {
  self: 'person',
  paper: 'newspaper',
  forces: 'shield',
  science: 'flask',
  nations: 'globe',
  government: 'bank',
};

/** What each drawer has waiting: units in the field, wars, or a country without a project. */
function noticeOf(game: ConquestState, panel: WorldPanelId): number | '!' | null {
  const { wars, research, units } = game.world!;
  if (panel === 'forces') return units.filter((unit) => commandsUnit(game, unit)).length || null;
  if (panel === 'paper') return hasFreshNews(game) ? '!' : null;
  if (panel === 'nations') return wars.length || null;
  const isIdle = holdsPresidency(game) && !research.current && openTechnologies(game).length > 0;
  return panel === 'science' && isIdle ? '!' : null;
}

/** The six drawers of the living world: over the map on a desk, at the thumb's reach on a phone. */
export function WorldMenu({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const panel = useWorldStore((s) => s.panel);
  const open = useWorldStore((s) => s.open);
  return (
    <nav className="world-menu" aria-label={t('conquest.world.ui.menu')}>
      {WORLD_PANELS.map((id) => {
        const notice = noticeOf(game, id);
        return (
          <button
            key={id}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={panel === id}
            onClick={() => open(panel === id ? null : id)}
          >
            <Icon name={ICONS[id]} />
            <span>{t(`conquest.world.ui.panel.${id}`)}</span>
            {notice !== null && (
              <span
                className="world-menu-notice"
                data-urgent={id === 'nations' || (id === 'science' && notice === '!')}
              >
                {notice}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
