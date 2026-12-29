import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AI_PARTIES,
  BROKEN_WORD,
  GOVERNOR_DUES,
  INTERNAL_COST,
  PARTY_LINES,
  chairsSection,
  foundedOwnParty,
  heldProvinces,
  internalChance,
  leaveCost,
  lineRegions,
  needsSection,
} from '@republica/game-engine';
import type { ConquestState, PartyLine, PartyRegion } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { ConfirmAction } from '../ConfirmAction.js';
import { useConquestPlay } from '../conquestPlay.js';
import { EffectChips } from '../EffectChips.js';
import { effectChips, effectMarks, partyName, provinceName } from '../labels.js';
import type { Translate } from '../labels.js';
import { EmblemPicker } from './emblem/EmblemPicker.js';
import { SectionAction } from './SectionAction.js';
import { clearEmblem } from './emblem/emblemStore.js';

const regionList = (t: Translate, regions: readonly PartyRegion[]) =>
  regions.map((region) => t(`conquest.region.${region}`)).join(', ');

function LineSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { line } = game.politics!;
  const options = PARTY_LINES.filter((option) => option !== line);
  const [picked, setPicked] = useState<PartyLine>(options[0]!);
  const target = options.includes(picked) ? picked : options[0]!;
  const { wins, loses } = lineRegions(target);
  return (
    <section>
      <h3 className="conquest-panel-heading">{t('conquest.own.line')}</h3>
      <p>{t('conquest.own.lineNow', { line: t(`conquest.line.${line}`) })}</p>
      <p className="conquest-muted">{t('conquest.own.lineHint')}</p>
      <label className="conquest-field conquest-field-inline">
        <span>{t('conquest.own.newLine')}</span>
        <select value={target} onChange={(event) => setPicked(event.target.value as PartyLine)}>
          {options.map((option) => (
            <option key={option} value={option}>
              {t(`conquest.line.${option}`)}
            </option>
          ))}
        </select>
      </label>
      <ActionButton game={game} action={{ type: 'set_line', line: target }}>
        {t('conquest.own.setLine')}
        {wins.length > 0 && (
          <small className="conquest-action-effects">
            {t('conquest.own.wins', { regions: regionList(t, wins) })}
          </small>
        )}
        {loses.length > 0 && (
          <small className="conquest-action-effects">
            {t('conquest.own.loses', { regions: regionList(t, loses) })}
          </small>
        )}
      </ActionButton>
    </section>
  );
}

function LeadershipSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { leads, internalDue } = game.politics!;
  if (leads) return <p className="conquest-muted">{t('conquest.own.leading', { turn: internalDue })}</p>;
  return (
    <section>
      <p className="conquest-hud-warning">{t('conquest.own.deposed')}</p>
      <ActionButton game={game} action={{ type: 'call_internal' }} cost={INTERNAL_COST}>
        {t('conquest.own.internal')}
        <small className="conquest-action-effects">
          {t('conquest.own.internalChance', { chance: Math.round(internalChance(game) * 100) })}
        </small>
      </ActionButton>
    </section>
  );
}

function PactsSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const allies = AI_PARTIES.filter((party) => game.player.allies.includes(party));
  if (!allies.length) return null;
  return (
    <section>
      <h3 className="conquest-panel-heading">{t('conquest.pact.current')}</h3>
      <ul className="conquest-own-list">
        {allies.map((party) => (
          <li key={party}>
            <p>
              {partyName(t, party, game)} · {t(`conquest.pact.${game.politics!.pacts[party] ?? 'open'}`)}
            </p>
            <ActionButton game={game} action={{ type: 'break_alliance', party }}>
              {t('conquest.pact.break', { party: partyName(t, party, game) })}
              <EffectChips marks={effectMarks(t, { renown: -BROKEN_WORD })} />
            </ActionButton>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NomineesSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const held = heldProvinces(game);
  const nominees = Object.entries(game.politics!.nominees);
  return (
    <section>
      <h3 className="conquest-panel-heading">{t('conquest.own.nominees')}</h3>
      <p className="conquest-muted">{t('conquest.own.nomineesHint', { dues: GOVERNOR_DUES })}</p>
      {nominees.length > 0 && (
        <ul className="conquest-own-list">
          {nominees.map(([id, name]) => (
            <li key={id}>
              {provinceName(id)}: {name} ·{' '}
              {t(held.includes(id) ? 'conquest.own.governs' : 'conquest.own.runs')}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function LeaveSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { act, errorOf } = useConquestPlay();
  const leave = { type: 'leave_party' } as const;
  const error = errorOf(game, leave);
  if (error === 'bad_action') return null;
  const founded = foundedOwnParty(game);
  const cost = {
    party: partyName(t, game.player.party!, game),
    effects: effectChips(t, leaveCost(game)).join(', '),
  };
  return (
    <section>
      {error ? (
        <ActionButton game={game} action={leave}>
          {t('conquest.own.leave')}
        </ActionButton>
      ) : (
        <ConfirmAction
          label={t('conquest.own.leave')}
          question={t(founded ? 'conquest.own.dissolveAsk' : 'conquest.own.leaveAsk', cost)}
          confirmLabel={t('conquest.own.leaveConfirm')}
          onConfirm={() => {
            act(leave);
            if (founded) clearEmblem();
          }}
        />
      )}
      <p className="conquest-muted">{t('conquest.own.leaveHint')}</p>
    </section>
  );
}

/** The local section is optional once a career is under way, and still brings votes. */
function SectionSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (chairsSection(game)) return <p className="conquest-muted">{t('conquest.career.chairs')}</p>;
  return needsSection(game) ? null : <SectionAction game={game} />;
}

/** Everything about the player's party, folded until opened. Only founders run theirs. */
export function PartyPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const founded = foundedOwnParty(game);
  const { party } = game.player;
  if (!game.politics || !party) return null;
  return (
    <details className="conquest-measures conquest-own">
      <summary className="conquest-button">
        {founded ? t('conquest.own.title') : t('conquest.own.member', { party: partyName(t, party, game) })}
      </summary>
      <div className="conquest-own-body">
        {founded && (
          <>
            {game.playerParty && <EmblemPicker color={game.playerParty.color} />}
            <LeadershipSection game={game} />
            <LineSection game={game} />
            <NomineesSection game={game} />
          </>
        )}
        {!founded && <SectionSection game={game} />}
        <PactsSection game={game} />
        <LeaveSection game={game} />
      </div>
    </details>
  );
}
