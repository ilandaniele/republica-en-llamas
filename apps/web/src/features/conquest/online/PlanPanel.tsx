import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AI_PARTIES,
  CONQUEST_COSTS,
  MATCH_ACTIONS_PER_ROUND,
  conquestPlanError,
  findSeat,
  isSeatActive,
  isSeatAwaited,
  nextOffice,
} from '@republica/game-engine';
import type { AiPartyId, ConquestMatchAction, ConquestRoomView, ConquestState } from '@republica/game-engine';
import { MoveTroops } from '../MoveTroops.js';
import { errorText, partyName } from '../labels.js';
import { useOnlineStore } from './onlineStore.js';
import { planActionLabel } from './onlineLabels.js';

interface PlanContext {
  room: ConquestRoomView;
  game: ConquestState;
}

const QUIET_ERRORS = new Set(['too_many_actions', 'game_over', 'no_action_points']);

function PlanButton({
  room,
  game,
  action,
  cost,
  tone = 'default',
}: PlanContext & { action: ConquestMatchAction; cost?: number; tone?: 'default' | 'war' }) {
  const { t } = useTranslation();
  const setPlan = useOnlineStore((s) => s.setPlan);
  const reasonId = useId();
  const choice = room.choice ?? undefined;
  const error = conquestPlanError(room.match!, room.you, [...room.plan, action], choice)?.error;
  const showReason = error && !QUIET_ERRORS.has(error);
  return (
    <div className="conquest-action">
      <button
        type="button"
        className="conquest-button"
        data-tone={tone}
        disabled={!!error}
        aria-describedby={showReason ? reasonId : undefined}
        onClick={() => setPlan([...room.plan, action])}
      >
        <span>{planActionLabel(t, action, game)}</span>
        {cost !== undefined && (
          <span className="conquest-button-cost">{t('conquest.action.cost', { cost })}</span>
        )}
      </button>
      {showReason && (
        <p id={reasonId} className="conquest-action-reason">
          {errorText(t, error, game)}
        </p>
      )}
    </div>
  );
}

function AlliancePicker({ room, game }: PlanContext) {
  const { t } = useTranslation();
  const taken = new Set(room.match!.seats.map((seat) => seat.career.party));
  const candidates = AI_PARTIES.filter((party) => !taken.has(party) && !game.player.allies.includes(party));
  const [ally, setAlly] = useState<AiPartyId | null>(null);
  const chosen = ally && candidates.includes(ally) ? ally : candidates[0];
  if (!chosen || game.player.allies.length >= 2) return null;
  return (
    <div className="conquest-alliance">
      <label className="conquest-field conquest-field-inline">
        <span>{t('conquest.action.allyWith')}</span>
        <select value={chosen} onChange={(event) => setAlly(event.target.value as AiPartyId)}>
          {candidates.map((party) => (
            <option key={party} value={party}>
              {partyName(t, party, game)}
            </option>
          ))}
        </select>
      </label>
      <PlanButton
        room={room}
        game={game}
        action={{ type: 'alliance', party: chosen }}
        cost={CONQUEST_COSTS.alliance}
      />
    </div>
  );
}

/** Orders for your troops: training and moves from the selected province, and supplies. */
function WarOrders({ room, game, selected, commanded }: PlanContext & WarContext) {
  const province = selected && commanded.includes(selected) ? game.provinces[selected]! : null;
  return (
    <>
      {province && (
        <PlanButton
          room={room}
          game={game}
          action={{ type: 'train_troops', province: province.id }}
          cost={CONQUEST_COSTS.train}
          tone="war"
        />
      )}
      {province && province.troops > 1 && (
        <MoveTroops key={province.id} game={game} province={province}>
          {(action) => <PlanButton room={room} game={game} action={action} tone="war" />}
        </MoveTroops>
      )}
      {game.player.status === 'active' && game.player.office !== 'presidente' && (
        <PlanButton room={room} game={game} action={{ type: 'civil_war' }} tone="war" />
      )}
      {commanded.length > 0 && (
        <PlanButton
          room={room}
          game={game}
          action={{ type: 'develop_supplies' }}
          cost={CONQUEST_COSTS.supplies}
          tone="war"
        />
      )}
    </>
  );
}

function PlannedList({ room, game }: PlanContext) {
  const { t } = useTranslation();
  const setPlan = useOnlineStore((s) => s.setPlan);
  const submitted = room.members.find((member) => member.seat === room.you)!.submitted;
  if (!room.plan.length) return <p className="conquest-muted">{t('conquest.online.planEmpty')}</p>;
  return (
    <ol className="online-plan">
      {room.plan.map((action, index) => {
        const label = planActionLabel(t, action, game);
        return (
          <li key={`${index}-${action.type}`}>
            <span className="online-plan-slot tabular-nums">{index + 1}</span>
            <span>{label}</span>
            {!submitted && (
              <button
                type="button"
                className="conquest-icon-button"
                aria-label={t('conquest.online.remove', { action: label })}
                onClick={() => setPlan(room.plan.filter((_, position) => position !== index))}
              >
                <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
                  <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function TurnSubmit({ room }: { room: ConquestRoomView }) {
  const { t } = useTranslation();
  const endTurn = useOnlineStore((s) => s.endTurn);
  const waiting = room.members.filter(
    (member) => !member.submitted && isSeatAwaited(findSeat(room.match!, member.seat)!),
  ).length;
  const submitted = room.members.find((member) => member.seat === room.you)!.submitted;
  if (submitted)
    return (
      <p className="online-submitted" role="status">
        {t('conquest.online.submitted', { count: waiting })}
      </p>
    );
  return (
    <button type="button" className="conquest-button conquest-end-turn" data-tone="primary" onClick={endTurn}>
      {t('conquest.online.endTurn')}
    </button>
  );
}

interface WarContext {
  selected: string | null;
  commanded: readonly string[];
}

/** Builds this turn's plan: up to two actions, checked by the engine before they reach the server. */
export function PlanPanel({ room, game, selected, commanded }: PlanContext & WarContext) {
  const { t } = useTranslation();
  const target = nextOffice(game.player.office);
  const active = isSeatActive(findSeat(room.match!, room.you)!);
  const submitted = room.members.find((member) => member.seat === room.you)!.submitted;
  const open = active && !submitted && !room.match!.isOver;
  return (
    <section className="conquest-actionbar" aria-labelledby="online-plan-title">
      <h2 id="online-plan-title" className="conquest-panel-heading">
        {t('conquest.online.plan')}{' '}
        <span className="tabular-nums">
          {room.plan.length}/{MATCH_ACTIONS_PER_ROUND}
        </span>
      </h2>
      <PlannedList room={room} game={game} />
      {open && (
        <div className="conquest-actionbar-grid">
          {selected ? (
            <>
              <PlanButton room={room} game={game} action={{ type: 'militate', province: selected }} />
              {game.player.candidacy && (
                <PlanButton
                  room={room}
                  game={game}
                  action={{ type: 'campaign', province: selected }}
                  cost={CONQUEST_COSTS.campaign}
                />
              )}
            </>
          ) : (
            <p className="conquest-muted">
              {t(game.warMode ? 'conquest.online.selectProvinceWar' : 'conquest.online.selectProvince')}
            </p>
          )}
          <PlanButton room={room} game={game} action={{ type: 'fundraise' }} />
          {target && !game.player.candidacy && game.player.status === 'active' && (
            <PlanButton room={room} game={game} action={{ type: 'run_for_office' }} />
          )}
          <PlanButton
            room={room}
            game={game}
            action={{ type: 'hire_security' }}
            cost={CONQUEST_COSTS.security}
          />
          <AlliancePicker room={room} game={game} />
          {game.warMode && <WarOrders room={room} game={game} selected={selected} commanded={commanded} />}
        </div>
      )}
      {active && !room.match!.isOver && <TurnSubmit room={room} />}
    </section>
  );
}
