import { hasSayIn } from '@republica/game-engine';
import type { Area, ConquestState } from '@republica/game-engine';
import { WORLD_PANELS } from './worldStore.js';
import type { OpenPanel, WorldPanelId } from './worldStore.js';

const AREA_OF: Partial<Record<WorldPanelId, Area>> = {
  forces: 'forces',
  science: 'science',
  nations: 'nations',
};
/** Any of these gives something to do in the government's drawer. */
const GOVERNING: readonly Area[] = ['congress', 'rule', 'atom'];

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
    if (id === 'government') return GOVERNING.some((area) => hasSayIn(game, area));
    const area = AREA_OF[id];
    return !area || hasSayIn(game, area);
  });

export const panelTitle = (panel: OpenPanel): string =>
  OWN_TITLES[panel] ?? `conquest.world.ui.panel.${panel}`;
