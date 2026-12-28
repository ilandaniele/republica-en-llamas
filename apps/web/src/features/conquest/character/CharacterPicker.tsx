import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CharacterGroup } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { campaignMedals } from '../campaign/medals.js';
import { CAST_GROUPS, castOf } from './cast.js';
import type { CastMember } from './cast.js';
import { CastPortrait } from './CastPortrait.js';
import './character.css';

interface CharacterPickerProps {
  chosen: CastMember;
  isLocked: (member: CastMember) => boolean;
  onChoose: (member: CastMember) => void;
  onLocked: (member: CastMember) => void;
}

function CastCard({
  member,
  isChosen,
  isLocked,
  hasMedal,
  onChoose,
}: {
  member: CastMember;
  isChosen: boolean;
  isLocked: boolean;
  hasMedal: boolean;
  onChoose: () => void;
}) {
  const { t } = useTranslation();
  const { id, name, party, era } = member;
  const hint = party
    ? t('conquest.character.governs', { party: t(`conquest.party.${party}`) })
    : t(`conquest.character.hint.${id}`);
  return (
    <label className="cast-card" data-locked={isLocked || undefined}>
      <input type="radio" name="conquest-character" value={id} checked={isChosen} onChange={onChoose} />
      <span className="cast-card-picture" aria-hidden="true">
        <CastPortrait member={member} />
      </span>
      {hasMedal && (
        <span className="cast-card-medal" role="img" aria-label={t('conquest.saga.medal')}>
          <Icon name="medal" />
        </span>
      )}
      <span className="cast-card-text">
        <strong>
          {era
            ? t('conquest.character.era', { name, year: era.year })
            : (name ?? t(`conquest.character.name.${id}`))}
        </strong>
        <span>{isLocked ? t('conquest.character.locked') : hint}</span>
      </span>
    </label>
  );
}

/** Who the player will be: a president, somebody important or a civilian. */
export function CharacterPicker({ chosen, isLocked, onChoose, onLocked }: CharacterPickerProps) {
  const { t } = useTranslation();
  const [medals] = useState(campaignMedals);
  const openGroup = (group: CharacterGroup) =>
    onChoose(castOf(group).find((member) => !isLocked(member)) ?? castOf(group)[0]!);
  return (
    <fieldset className="cast">
      <legend>{t('conquest.character.title')}</legend>
      <div className="cast-groups">
        {CAST_GROUPS.map((group) => (
          <button
            key={group}
            type="button"
            aria-pressed={chosen.group === group}
            onClick={() => chosen.group !== group && openGroup(group)}
          >
            {t(`conquest.character.group.${group}`)}
          </button>
        ))}
      </div>
      <p className="cast-hint">{t(`conquest.character.groupHint.${chosen.group}`)}</p>
      <div className="cast-cards" data-group={chosen.group}>
        {castOf(chosen.group).map((member) => (
          <CastCard
            key={member.id}
            member={member}
            isChosen={member.id === chosen.id}
            isLocked={isLocked(member)}
            hasMedal={medals.includes(member.id)}
            onChoose={() => (isLocked(member) ? onLocked(member) : onChoose(member))}
          />
        ))}
      </div>
    </fieldset>
  );
}
