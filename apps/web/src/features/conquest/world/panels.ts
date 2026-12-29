import { hasSayIn } from '@republica/game-engine';
import type { Area, ConquestState } from '@republica/game-engine';
import { WORLD_PANELS } from './worldStore.js';
import type { OpenPanel, WorldPanelId } from './worldStore.js';

const AREA_OF: Partial<Record<WorldPanelId, Area>> = {
  forces: 'forces',
  science: 'science',
  nations: 'nations',
};

const OWN_TITLES: Partial<Record<OpenPanel, string>> = {
  help: 'conquest.help.title',
  campaign: 'conquest.saga.title',
  options: 'conquest.play.options.title',
  actions: 'conquest.play.actionsButton',
  turn: 'conquest.play.turnTitle',
  province: 'conquest.play.provinceTitle',
};

/** The drawers the player has a use for today; the rest show up as they gain power. */
export const openPanels = (game: ConquestState): WorldPanelId[] =>
  WORLD_PANELS.filter((id) => {
    const area = AREA_OF[id];
    return !area || hasSayIn(game, area);
  });

/** Whoever has no part in Congress or the presidency only reads how the country is doing. */
export function panelTitle(game: ConquestState, panel: OpenPanel): string {
  const isReader = panel === 'government' && !hasSayIn(game, 'congress') && !hasSayIn(game, 'rule');
  return OWN_TITLES[panel] ?? `conquest.world.ui.panel.${isReader ? 'country' : panel}`;
}
