import { nextOffice } from '@republica/game-engine';
import type {
  ConquestMatchAction,
  ConquestMatchError,
  ConquestRoomView,
  ConquestState,
} from '@republica/game-engine';
import { errorText, officeName, partyName, provinceName } from '../labels.js';
import type { Translate } from '../labels.js';

export function planActionLabel(t: Translate, action: ConquestMatchAction, game: ConquestState): string {
  switch (action.type) {
    case 'fundraise':
      return t('conquest.action.fundraise');
    case 'hire_security':
      return t('conquest.action.security');
    case 'run_for_office': {
      const target = nextOffice(game.player.office);
      return t('conquest.action.run', { office: target ? officeName(t, target) : '' });
    }
    case 'alliance':
      return t('conquest.online.allyWith', { party: partyName(t, action.party, game) });
    case 'militate':
      return t('conquest.online.militateIn', { province: provinceName(action.province) });
    case 'campaign':
      return t('conquest.online.campaignIn', { province: provinceName(action.province) });
  }
}

/** Server codes: `plan:<engine error>` reuses the solo game's explanations, the rest are room errors. */
export function roomErrorText(t: Translate, code: string, game: ConquestState | null): string {
  if (code.startsWith('plan:') && game) return errorText(t, code.slice(5) as ConquestMatchError, game);
  return t(`conquest.online.error.${code}`, { defaultValue: t('conquest.online.error.generic') });
}

export function seatName(room: ConquestRoomView, seat: string): string {
  return room.members.find((member) => member.seat === seat)?.name ?? seat;
}
