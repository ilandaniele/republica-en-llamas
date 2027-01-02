import { clamp } from '../utils.js';
import { COSTS, OFFICE_WAGE, SECURITY_HIRE_GAIN, SUPPLIES_PER_DEVELOPMENT } from './constants.js';
import { defaultMarch, defaultRecruit } from './command.js';
import { applyPublicDuty } from './duty.js';
import { nextOffice } from './elections.js';
import { resolveConquestEvent } from './events.js';
import { realIncome } from './economy.js';
import { hireGuards } from './guards.js';
import { changeTrade, recordRank } from './life.js';
import { applyNationalAction } from './national.js';
import { applyInvest, applySpyOn, applyWork } from './paths.js';
import { allianceCost, signPact } from './politics/pacts.js';
import { openOwnParty } from './politics/party.js';
import { castVote } from './politics/vote.js';
import { renewPresidentialCard, resolvePresidentialDecision } from './presidency.js';
import { conquestActionError } from './rules.js';
import { applySignature } from './signatures.js';
import { rollBetween, shiftSupport, stepRng, withProvince } from './support.js';
import { applyTraining } from './training.js';
import { startCivilWar } from './rising.js';
import { disbandCells, organizeCell } from './uprising.js';
import { effortOf, shiftEnergy } from './world/energy.js';
import { ODD_JOB_PAY, marchInProtest, volunteerAtKitchen } from './voter.js';
import { advanceTroops, commandedProvinces, settleResistance } from './war.js';
import { donorsWill } from './world/wealth.js';
import type { ConquestAction, ConquestPlayer, ConquestState } from './types.js';

function updatePlayer(state: ConquestState, update: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...update } };
}

function gainRenown(state: ConquestState, amount: number): number {
  return clamp(state.player.renown + amount, 0, 100);
}

function boostSupport(state: ConquestState, province: string, min: number, max: number): ConquestState {
  const [rng, next] = stepRng(state);
  const party = state.player.party!;
  return withProvince(next, province, (p) => {
    const saturation = Math.max(0.25, 1 - p.support[party] / 50);
    return { support: shiftSupport(p.support, party, rollBetween(rng, min, max) * saturation) };
  });
}

function applyPathAction(state: ConquestState, action: ConquestAction): ConquestState {
  switch (action.type) {
    case 'choose_path':
      return changeTrade(state, action.path);
    case 'work':
      return applyWork(state);
    case 'march':
      return marchInProtest(state);
    case 'volunteer':
      return volunteerAtKitchen(state);
    case 'invest':
      return applyInvest(state, action.province);
    case 'spy_on':
      return applySpyOn(state, action.province);
    case 'signature':
      return applySignature(state, action.province);
    case 'public_duty':
      return applyPublicDuty(state, action.province);
    default:
      return applyNationalAction(state, action);
  }
}

export function applyCareerAction(state: ConquestState, action: ConquestAction): ConquestState {
  const { player } = state;
  switch (action.type) {
    case 'join_party':
      return updatePlayer(state, { party: action.party, renown: gainRenown(state, 3) });
    case 'found_party': {
      const founded = updatePlayer(
        { ...state, playerParty: { name: action.name.trim(), color: action.color } },
        { party: 'player', funds: player.funds - COSTS.foundParty, renown: gainRenown(state, 2) },
      );
      return withProvince(openOwnParty(founded), player.home, (p) => ({
        support: shiftSupport(p.support, 'player', 6),
      }));
    }
    case 'militate':
      return updatePlayer(boostSupport(state, action.province, 2, 4), { renown: gainRenown(state, 2) });
    case 'campaign':
      return updatePlayer(boostSupport(state, action.province, 4, 7), {
        renown: gainRenown(state, 3),
        funds: player.funds - COSTS.campaign,
      });
    case 'fundraise': {
      const [rng, next] = stepRng(state);
      const pay = state.household ? ODD_JOB_PAY : 8 + OFFICE_WAGE[player.office] * 3;
      const raised = realIncome(state, pay + rollBetween(rng, 0, 4));
      return updatePlayer(next, { funds: player.funds + Math.round(raised * donorsWill(state)) });
    }
    case 'alliance':
      return updatePlayer(signPact(state, action.party, action.terms), {
        allies: [...player.allies, action.party],
        funds: player.funds - allianceCost(state, action.terms),
      });
    case 'run_for_office':
      return updatePlayer(state, { candidacy: action.office ?? nextOffice(player.office) });
    case 'hire_security':
      return updatePlayer(hireGuards(state), {
        security: clamp(player.security + SECURITY_HIRE_GAIN, 0, 100),
        funds: player.funds - COSTS.security,
      });
    default:
      return applyPathAction(state, action);
  }
}

/** What an action does, without spending its action point. */
export function applyWarAction(state: ConquestState, action: ConquestAction): ConquestState {
  const { player } = state;
  switch (action.type) {
    case 'train_troops': {
      const unit = action.unit ?? defaultRecruit(state, action.province)!;
      return applyTraining(state, action.province, unit);
    }
    case 'develop_supplies': {
      const calmed = commandedProvinces(state).reduce(
        (next, id) => withProvince(next, id, (p) => ({ unrest: clamp(p.unrest - 5, 0, 100) })),
        state,
      );
      return updatePlayer(calmed, {
        supplies: clamp(player.supplies + SUPPLIES_PER_DEVELOPMENT, 0, 100),
        funds: player.funds - COSTS.supplies,
      });
    }
    case 'move_troops':
      return advanceTroops(
        state,
        action.from,
        action.to,
        action.amount,
        action.unit ?? defaultMarch(state, action.from),
      );
    case 'civil_war':
      return startCivilWar(state);
    case 'organize_cell':
      return organizeCell(state);
    case 'disband_cells':
      return disbandCells(state);
    default:
      return applyCareerAction(state, action);
  }
}

/**
 * Applies one player action. Invalid actions return the same state object;
 * use conquestActionError to explain why.
 */
export function applyConquestAction(state: ConquestState, action: ConquestAction): ConquestState {
  if (conquestActionError(state, action)) return state;
  if (action.type === 'resolve_event')
    return renewPresidentialCard(resolveConquestEvent(state, action.choice));
  if (action.type === 'pass_event') return renewPresidentialCard({ ...state, pendingEvent: null });
  if (action.type === 'presidential_decision') return resolvePresidentialDecision(state, action.decision);
  if (action.type === 'cast_vote') return castVote(state, action.ballot);
  const next = applyWarAction(state, action);
  const tired = shiftEnergy(next, -effortOf(state, action));
  const spent = recordRank({ ...tired, actionPoints: tired.actionPoints - 1 });
  return renewPresidentialCard(settleResistance(spent));
}
