import {
  actsOffered,
  cellsReady,
  commandedProvinces,
  holdsPresidency,
  isInside,
} from '@republica/game-engine';
import type { ActId, ConquestState } from '@republica/game-engine';
import type { IconName } from '../../../../components/Icon.js';
import { ACTION_GROUPS } from '../worldStore.js';
import type { ActionGroup } from '../worldStore.js';

export const GROUP_ICONS: Record<ActionGroup, IconName> = {
  jail: 'lock',
  work: 'briefcase',
  people: 'handshake',
  politics: 'podium',
  government: 'bank',
  force: 'swords',
  shadow: 'flame',
  care: 'heart',
  move: 'walk',
};

interface ActLook {
  group: ActionGroup;
  icon: IconName;
}

export const ACT_LOOKS: Record<ActId, ActLook> = {
  study: { group: 'work', icon: 'graduation' },
  harvest: { group: 'work', icon: 'crate' },
  load_ships: { group: 'work', icon: 'crate' },
  pray: { group: 'people', icon: 'cross' },
  visit_troops: { group: 'people', icon: 'medal' },
  inspect_works: { group: 'people', icon: 'building' },
  help_migrants: { group: 'people', icon: 'heart' },
  meet_people: { group: 'people', icon: 'handshake' },
  march_for_peace: { group: 'people', icon: 'megaphone' },
  go_underground: { group: 'shadow', icon: 'moon' },
  buy_arms: { group: 'shadow', icon: 'banknote' },
  steal_arms: { group: 'shadow', icon: 'crate' },
  steal_tank: { group: 'shadow', icon: 'bolt' },
  sabotage: { group: 'shadow', icon: 'bomb' },
  raise_band: { group: 'shadow', icon: 'fist' },
  claim_zone: { group: 'shadow', icon: 'flag' },
  run_protection: { group: 'shadow', icon: 'coins' },
  lie_low: { group: 'shadow', icon: 'moon' },
  seek_amnesty: { group: 'shadow', icon: 'scale' },
  dig_shelter: { group: 'care', icon: 'tunnel' },
  take_iodine: { group: 'care', icon: 'medkit' },
  search_ruins: { group: 'care', icon: 'search' },
  work_inside: { group: 'jail', icon: 'briefcase' },
  study_inside: { group: 'jail', icon: 'graduation' },
  win_respect: { group: 'jail', icon: 'fist' },
  pay_guard: { group: 'jail', icon: 'banknote' },
  escape_jail: { group: 'jail', icon: 'tunnel' },
};

export const actsIn = (game: ConquestState, group: ActionGroup): ActId[] =>
  actsOffered(game).filter((act) => ACT_LOOKS[act].group === group);

/** Whoever is neither inside nor on the run keeps a job, a party and an open door. */
export const isFreeCitizen = (game: ConquestState): boolean =>
  game.player.status === 'active' && !game.world!.outlaw && !isInside(game);

/** Whether there are cells to plant, a war to start or provinces to supply. */
function hasForce(game: ConquestState): boolean {
  if (game.household) return false;
  const { party, status, office } = game.player;
  const canRise = !!party && status === 'active';
  return (
    commandedProvinces(game).length > 0 ||
    (canRise && (office === 'civilian' || !!game.cells)) ||
    (canRise && office !== 'presidente' && (!!game.warMode || cellsReady(game)))
  );
}

function hasMore(game: ConquestState, group: ActionGroup): boolean {
  switch (group) {
    case 'work':
    case 'politics':
      return isFreeCitizen(game);
    case 'people':
      return isFreeCitizen(game) && !!game.household;
    case 'care':
      return isFreeCitizen(game) && !game.household;
    case 'government':
      return !!game.economy && holdsPresidency(game);
    case 'force':
      return hasForce(game);
    case 'move':
      return game.world!.hero.moves > 0 && !isInside(game);
    default:
      return false;
  }
}

/** The kinds of actions that have something to offer today, in the order of their tabs. */
export const actionGroups = (game: ConquestState): ActionGroup[] =>
  ACTION_GROUPS.filter((group) => actsIn(game, group).length > 0 || hasMore(game, group));
