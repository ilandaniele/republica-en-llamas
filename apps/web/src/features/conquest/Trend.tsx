import { useTranslation } from 'react-i18next';
import { Icon } from '../../components/Icon.js';
import './trend.css';

/** How far a figure is from where it was at the end of the last turn; nothing when it has not moved. */
export function Trend({ change, isWorseUp = false }: { change: number; isWorseUp?: boolean }) {
  const { t } = useTranslation();
  const amount = Math.abs(Math.round(change));
  if (!amount) return null;
  const isUp = change > 0;
  return (
    <span className="trend" data-tone={isUp === isWorseUp ? 'bad' : 'good'}>
      <Icon name={isUp ? 'arrowUp' : 'arrowDown'} />
      <span aria-hidden="true">{amount}</span>
      <span className="sr-only">{t(isUp ? 'conquest.trend.up' : 'conquest.trend.down', { amount })}</span>
    </span>
  );
}
