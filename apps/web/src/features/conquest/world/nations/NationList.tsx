import { useDeferredValue, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../../components/Icon.js';
import { NationRow } from './NationRow.js';
import { FILTERS, findNations } from './standings.js';
import type { NationFilter, Standing } from './standings.js';

/** Every country, to search, filter and open: whatever the globe does can be done from here. */
export function NationList({
  standings,
  isHidden,
  onPick,
}: {
  standings: readonly Standing[];
  /** Kept while a country is open, so that the search and the place in the list are still there. */
  isHidden: boolean;
  onPick: (id: string) => void;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<NationFilter>('all');
  const wanted = useDeferredValue(query);
  const found = useMemo(() => findNations(standings, filter, wanted), [standings, filter, wanted]);
  const showAll = () => {
    setQuery('');
    setFilter('all');
  };

  return (
    <div className="nations-list" hidden={isHidden}>
      <label className="nations-search">
        <Icon name="search" />
        <span className="sr-only">{t('conquest.world.nations.search')}</span>
        <input
          type="search"
          value={query}
          placeholder={t('conquest.world.nations.search')}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="nations-filters" role="group" aria-label={t('conquest.world.nations.filters')}>
        {FILTERS.map((id) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {t(`conquest.world.nations.filter.${id}`)}
          </button>
        ))}
      </div>
      {found.length > 0 ? (
        <ul className="nations-rows" aria-label={t('conquest.world.nations.list')}>
          {found.map(({ id, name, mark, relation, tension, treaties, isArmed, isLost }) => (
            <NationRow
              key={id}
              {...{ id, name, mark, relation, tension, isArmed, isLost, onPick }}
              treaties={treaties.join(' ')}
            />
          ))}
        </ul>
      ) : (
        <div className="nations-empty" role="status">
          <p>
            {wanted.trim() || (filter !== 'tense' && filter !== 'treaty')
              ? t('conquest.world.nations.noMatch', { query: wanted.trim() })
              : t(`conquest.world.nations.empty.${filter}`)}
          </p>
          <button type="button" className="conquest-link" onClick={showAll}>
            {t('conquest.world.nations.showAll')}
          </button>
        </div>
      )}
    </div>
  );
}
