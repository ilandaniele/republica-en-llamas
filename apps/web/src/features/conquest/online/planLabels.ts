import { foundedOwnParty, nextOffice } from '@republica/game-engine';
import type { ConquestMatchAction, ConquestState } from '@republica/game-engine';
import { officeName, partyName, provinceName } from '../labels.js';
import type { Translate } from '../labels.js';

type LabelOf<Action> = (t: Translate, action: Action, game: ConquestState) => string;
type PlanLabels = {
  [Type in ConquestMatchAction['type']]: LabelOf<Extract<ConquestMatchAction, { type: Type }>>;
};

const at = (action: string, province: string) => `${action} · ${provinceName(province)}`;

const PLAN_LABELS: PlanLabels = {
  fundraise: (t) => t('conquest.action.fundraise'),
  hire_security: (t) => t('conquest.action.security'),
  develop_supplies: (t) => t('conquest.action.supplies'),
  civil_war: (t) => t('conquest.online.civilWar'),
  buy_ads: (t) => t('conquest.campaign.ads'),
  call_internal: (t, _action, game) =>
    t(foundedOwnParty(game) ? 'conquest.own.internal' : 'conquest.career.section'),
  organize_cell: (t) => t('conquest.uprising.organize'),
  disband_cells: (t) => t('conquest.uprising.disband'),
  run_for_office: (t, { office }, { player }) => {
    const target = office ?? player.candidacy ?? nextOffice(player.office);
    return t('conquest.action.run', { office: target ? officeName(t, target) : '' });
  },
  alliance: (t, { party }, game) => t('conquest.online.allyWith', { party: partyName(t, party, game) }),
  break_alliance: (t, { party }, game) => t('conquest.pact.break', { party: partyName(t, party, game) }),
  set_line: (t, { line }) => t('conquest.online.newLine', { line: t(`conquest.line.${line}`) }),
  choose_path: (t, { path }) => t('conquest.online.newTrade', { trade: t(`conquest.path.${path}`) }),
  work: (t, _action, { player }) => t(`conquest.action.work.${player.path}`),
  move_capital: (t, { move }) => t(`conquest.capital.${move}`),
  economic_measure: (t, { measure }) => t(`conquest.measure.${measure}`),
  state_of_siege: (t, { active }) => t(active ? 'conquest.siege.declare' : 'conquest.siege.lift'),
  militate: (t, { province }) => t('conquest.online.militateIn', { province: provinceName(province) }),
  campaign: (t, { province }) => t('conquest.online.campaignIn', { province: provinceName(province) }),
  rally: (t, { province }) => t('conquest.online.rallyIn', { province: provinceName(province) }),
  invest: (t, { province }) => t('conquest.online.investIn', { province: provinceName(province) }),
  spy_on: (t, { province }) => at(t('conquest.action.spyOn'), province),
  nominate_governor: (t, { province }) => at(t('conquest.nominee.name'), province),
  public_duty: (t, { province }, { player }) => at(t(`conquest.duty.${player.path}`), province),
  signature: (t, { province }, { player }) => at(t(`conquest.signature.${player.path}`), province),
  handle_protest: (t, { province, method }) => at(t(`conquest.protest.${method}`), province),
  train_troops: (t, { province, unit }) =>
    t('conquest.online.trainIn', {
      unit: t(unit ? `conquest.unit.${unit}` : 'conquest.panel.troops'),
      province: provinceName(province),
    }),
  move_troops: (t, { from, to, amount, unit }) =>
    t('conquest.online.moveTroops', {
      amount,
      unit: t(unit ? `conquest.unit.${unit}` : 'conquest.panel.troops'),
      from: provinceName(from),
      to: provinceName(to),
    }),
};

/** One planned order as the plan lists it, with its province or party. */
export function planActionLabel(t: Translate, action: ConquestMatchAction, game: ConquestState): string {
  return (PLAN_LABELS[action.type] as LabelOf<ConquestMatchAction>)(t, action, game);
}
