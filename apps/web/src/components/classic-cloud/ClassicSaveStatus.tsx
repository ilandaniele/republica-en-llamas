import { useTranslation } from 'react-i18next';
import { useClassicCloudStore } from '../../stores/classicCloud.js';

/** Where the run is saved, for accounts only. Screen readers hear the failure, not every turn. */
export function ClassicSaveStatus({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  const status = useClassicCloudStore((s) => s.status);
  if (status === 'off') return null;
  const hasFailed = status === 'failed';
  const text = t(`conquest.cloud.${status}`);
  return (
    <p className={`text-sm ${hasFailed ? 'text-crimson-300' : 'text-smoke-400'} ${className}`}>
      {!hasFailed && text}
      <span role="status">{hasFailed && text}</span>
    </p>
  );
}
