import { useTranslation } from 'react-i18next';
import { effectChips, provinceName } from '../labels.js';
import type { usePresidentMap } from './usePresidentMap.js';

/** Where the card on the table happens or, right after deciding, what the decision changed there. */
export function CountryNews({ map, answer }: ReturnType<typeof usePresidentMap>) {
  const { t } = useTranslation();
  const province = answer?.province ?? map.pendingEvent?.province;
  if (!province) return null;
  return (
    <span className="country-news" data-tone={answer?.tone ?? 'pending'}>
      {t(answer ? 'country.changed' : 'country.now')} <strong>{provinceName(province)}</strong>
      {answer && `: ${effectChips(t, answer.changes).join(', ')}`}.
    </span>
  );
}
