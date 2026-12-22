import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  CONGRESS_ACTIONS,
  consultaWinChance,
  mergeEffects,
  resolveCongressSession,
  SWING_LEGISLATORS,
  type ChamberTally,
  type CongressActionId,
  type CongressDecisions,
  type CongressOutcome,
  type EventCard,
  type GameState,
  type LawResponse,
  type SwingChoice,
} from '@republica/game-engine';
import { ACTION_LABELS, describeEffects, LEGISLATOR_NAMES } from '../lib/congressText.js';
import { translate } from '../lib/translate.js';
import { OptionButton } from './OptionButton.js';

interface CongressSessionProps {
  card: EventCard;
  gameState: GameState;
  onComplete: (decisions: CongressDecisions) => void;
}

const ACTION_IDS = Object.keys(CONGRESS_ACTIONS) as CongressActionId[];

const SWING_CHOICES: { id: SwingChoice; label: string }[] = [
  { id: 'accept', label: 'Acepto la demanda (+1 voto)' },
  { id: 'refuse', label: 'Me niego (−1 voto)' },
  { id: 'decide', label: 'Dejarlo decidir solo (50/50)' },
];

export function CongressSession({ card, gameState, onComplete }: CongressSessionProps) {
  const [decisions, setDecisions] = useState<CongressDecisions>({ actions: [], swingChoices: [] });
  const [voteCalled, setVoteCalled] = useState(false);
  const [responded, setResponded] = useState(false);
  const outcome = useMemo(
    () => resolveCongressSession(gameState, card, decisions),
    [gameState, card, decisions],
  );

  const swingLegislator = outcome.swingCandidates[decisions.swingChoices.length];
  const isSettled = outcome.usedDecree || outcome.withdrawn;

  const respond = (response: LawResponse | null) => {
    if (response) setDecisions({ ...decisions, response });
    setResponded(true);
  };

  if (!voteCalled && !isSettled) {
    return (
      <Negotiation
        outcome={outcome}
        usedActions={decisions.actions}
        onAction={(id) => setDecisions({ ...decisions, actions: [...decisions.actions, id] })}
        onWithdraw={() => setDecisions({ ...decisions, withdraw: true })}
        onVote={() => setVoteCalled(true)}
      />
    );
  }

  if (!isSettled && swingLegislator) {
    return (
      <View style={styles.panel}>
        <ChamberTallies chambers={outcome.chambers} />
        <Text style={styles.heading}>{LEGISLATOR_NAMES[swingLegislator]}</Text>
        <Text style={styles.note}>
          {translate('congress.action.cost', { cost: describeEffects(SWING_LEGISLATORS[swingLegislator]) })}
        </Text>
        {SWING_CHOICES.map(({ id, label }) => (
          <OptionButton
            key={id}
            label={label}
            onPress={() => setDecisions({ ...decisions, swingChoices: [...decisions.swingChoices, id] })}
          />
        ))}
      </View>
    );
  }

  if (outcome.responses.length > 0 && !responded) {
    return (
      <ResponseOptions
        outcome={outcome}
        winChance={consultaWinChance(gameState.political.popularity)}
        onRespond={respond}
      />
    );
  }

  return <SessionResult card={card} outcome={outcome} onContinue={() => onComplete(decisions)} />;
}

function ChamberTallies({ chambers }: { chambers: ChamberTally[] }) {
  return (
    <>
      {chambers.map(({ chamber, yes, required }) => (
        <Text key={chamber} style={styles.tally}>
          {translate(`congress.chamber.${chamber}`)}: {yes} {translate('congress.vote.yes')} /{' '}
          {translate('congress.needed.short', { count: required })}
        </Text>
      ))}
    </>
  );
}

function projectionText({ chambers }: CongressOutcome): string {
  const blocking = chambers.find((chamber) => !chamber.passed);
  if (!blocking) return translate('congress.projection.enough');
  if (!blocking.quorumReached) return translate('congress.projection.quorum');
  return translate('congress.projection.short', { count: blocking.required - blocking.yes });
}

interface NegotiationProps {
  outcome: CongressOutcome;
  usedActions: CongressActionId[];
  onAction: (id: CongressActionId) => void;
  onWithdraw: () => void;
  onVote: () => void;
}

function Negotiation({ outcome, usedActions, onAction, onWithdraw, onVote }: NegotiationProps) {
  const isExecutive = outcome.initiative === 'executive';
  return (
    <View style={styles.panel}>
      <Text style={styles.note}>
        {translate(isExecutive ? 'congress.session.executive' : 'congress.session.opposition')}
      </Text>
      <Text style={styles.heading}>{translate('congress.projection')}</Text>
      <ChamberTallies chambers={outcome.chambers} />
      <Text style={styles.note}>{projectionText(outcome)}</Text>
      {isExecutive && (
        <Text style={styles.note}>
          {translate('congress.actionsLeft')} {outcome.actionPointsLeft}
        </Text>
      )}
      {isExecutive &&
        ACTION_IDS.map((id) => (
          <NegotiationAction
            key={id}
            id={id}
            outcome={outcome}
            isUsed={usedActions.includes(id)}
            onPress={() => onAction(id)}
          />
        ))}
      <OptionButton
        label={translate(isExecutive ? 'congress.procedure.push' : 'congress.procedure.watch')}
        onPress={onVote}
        isPrimary
      />
      {isExecutive && (
        <OptionButton
          label={translate('congress.procedure.withdraw')}
          hint={translate('congress.procedure.withdrawHint')}
          onPress={onWithdraw}
        />
      )}
    </View>
  );
}

interface NegotiationActionProps {
  id: CongressActionId;
  outcome: CongressOutcome;
  isUsed: boolean;
  onPress: () => void;
}

function NegotiationAction({ id, outcome, isUsed, onPress }: NegotiationActionProps) {
  const { effects, isDecree, voteRange } = CONGRESS_ACTIONS[id];
  const isForbidden = isDecree === true && !outcome.decreeAllowed;
  const cost = translate('congress.action.cost', { cost: describeEffects(effects) });
  const votes = translate('congress.action.votes', { min: voteRange[0], max: voteRange[1] });
  const allowedHint = isDecree ? cost : `${votes}. ${cost}`;
  return (
    <OptionButton
      label={isUsed ? `${ACTION_LABELS[id]} (${translate('congress.action.used')})` : ACTION_LABELS[id]}
      hint={isForbidden ? translate('congress.dnu.forbidden') : allowedHint}
      disabled={isUsed || isForbidden || outcome.actionPointsLeft <= 0}
      onPress={onPress}
    />
  );
}

interface ResponseOptionsProps {
  outcome: CongressOutcome;
  winChance: number;
  onRespond: (response: LawResponse | null) => void;
}

function ResponseOptions({ outcome, winChance, onRespond }: ResponseOptionsProps) {
  const isOpposition = outcome.initiative === 'opposition';
  const hints: Partial<Record<LawResponse, string>> = {
    veto: translate('congress.response.vetoHint'),
    consulta: translate('congress.response.consultaHint', { chance: Math.round(winChance * 100) }),
  };
  return (
    <View style={styles.panel}>
      <ChamberTallies chambers={outcome.chambers} />
      <Text style={styles.heading}>
        {translate(isOpposition ? 'congress.response.opposition' : 'congress.response.failed')}
      </Text>
      {outcome.responses.map((response) => (
        <OptionButton
          key={response}
          label={translate(`congress.response.${response}`)}
          hint={hints[response]}
          onPress={() => onRespond(response)}
        />
      ))}
      {!isOpposition && (
        <OptionButton label={translate('congress.response.accept')} onPress={() => onRespond(null)} />
      )}
    </View>
  );
}

interface SessionResultProps {
  card: EventCard;
  outcome: CongressOutcome;
  onContinue: () => void;
}

function consultaText({ consulta, consultaBonus }: CongressOutcome): string | null {
  if (!consulta) return null;
  return consulta.won
    ? translate('congress.consulta.won', { votes: consultaBonus?.votes ?? 0 })
    : translate('congress.consulta.lost');
}

function SessionResult({ card, outcome, onContinue }: SessionResultProps) {
  const consulta = consultaText(outcome);
  const effects = mergeEffects(card.choices[outcome.choiceIndex]?.effects ?? {}, outcome.effects);
  return (
    <View style={styles.panel}>
      <Text style={styles.heading}>{translate(`congress.status.${outcome.status}`)}</Text>
      <ChamberTallies chambers={outcome.chambers} />
      {outcome.override && (
        <>
          <Text style={styles.note}>{translate('congress.override.title')}</Text>
          <ChamberTallies chambers={outcome.override} />
        </>
      )}
      {consulta && <Text style={styles.note}>{consulta}</Text>}
      <Text style={styles.note}>
        {translate('congress.result.effects')}: {describeEffects(effects)}
      </Text>
      <OptionButton label={translate('congress.continue')} onPress={onContinue} isPrimary />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 8 },
  heading: { fontSize: 15, fontWeight: '800', color: '#f0f0f0' },
  tally: { fontSize: 13, color: '#d4af37', fontFamily: 'monospace' },
  note: { fontSize: 12, color: '#a0a0a0', lineHeight: 17 },
});
