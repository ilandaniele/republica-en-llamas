import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GROUP_KINDS,
  MAX_GROUP_NAME,
  ZONE_RENT,
  groupCost,
  isInside,
  leadsResistance,
  protectionIncome,
  spotAt,
  zoneIncome,
} from '@republica/game-engine';
import type { ArmedGroup, ConquestState, GroupKind } from '@republica/game-engine';
import { OrderButton } from '../OrderButton.js';
import { PlaceList } from '../PlaceList.js';
import { cellName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';

function FoundGroup({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [kind, setKind] = useState<GroupKind>('cartel');
  const [name, setName] = useState('');
  const nameId = useId();
  return (
    <div className="self-group-form">
      <fieldset>
        <legend className="sr-only">{t('conquest.world.group.kind')}</legend>
        {GROUP_KINDS.map((id) => (
          <label key={id} className="self-group-kind">
            <input type="radio" name="group-kind" checked={kind === id} onChange={() => setKind(id)} />
            <strong>{t(`conquest.world.group.name.${id}`)}</strong>
            <small>{t(`conquest.world.group.hint.${id}`)}</small>
          </label>
        ))}
      </fieldset>
      <label className="conquest-field" htmlFor={nameId}>
        <span>{t('conquest.world.group.called')}</span>
        <input
          id={nameId}
          type="text"
          value={name}
          maxLength={MAX_GROUP_NAME}
          autoComplete="off"
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <OrderButton
        game={game}
        action={{ type: 'found_group', kind, name: name.trim() }}
        cost={groupCost(game)}
        tone="primary"
      >
        {t('conquest.world.group.found')}
      </OrderButton>
    </div>
  );
}

function Territory({ group }: { group: ArmedGroup }) {
  const { t } = useTranslation();
  if (!group.zones.length) return <p className="self-hint">{t('conquest.world.group.noZones')}</p>;
  return (
    <>
      <p className="self-hint">
        {t('conquest.world.group.income', { funds: zoneIncome(group), count: group.zones.length })}
      </p>
      <PlaceList
        onPick={(cell) => showOnMap('hero', cell, cell)}
        places={group.zones.map((cell) => ({
          cell,
          name: cellName(t, cell),
          detail: t(`conquest.world.placeKind.${spotAt(cell)!}`),
          kind: t('conquest.world.group.pays', { funds: ZONE_RENT[group.kind][spotAt(cell)!] ?? 0 }),
        }))}
      />
    </>
  );
}

/** The armed organisation of whoever lives outside the law: how to found it and the ground it holds. */
export function GroupSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { group } = game.world!;
  const isJailed = isInside(game);
  if (!isJailed && !leadsResistance(game)) return null;
  return (
    <section aria-labelledby="self-group">
      <h3 id="self-group">{group ? group.name : t('conquest.world.group.title')}</h3>
      {group ? (
        <>
          <Territory group={group} />
          {protectionIncome(group) > 0 && (
            <p className="self-hint">
              {t('conquest.world.group.protection', { funds: protectionIncome(group) })}
            </p>
          )}
        </>
      ) : (
        <>
          <p className="self-hint">
            {t(isJailed ? 'conquest.world.group.introInside' : 'conquest.world.group.intro')}
          </p>
          <FoundGroup game={game} />
        </>
      )}
    </section>
  );
}
