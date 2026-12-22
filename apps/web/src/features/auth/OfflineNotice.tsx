import { useTranslation } from 'react-i18next';

export function OfflineNotice({ onPlayOffline }: { onPlayOffline: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-navy-600 bg-navy-800 p-8 text-center">
        <p className="mb-3 font-serif text-xl font-bold text-crimson-400">⚠ {t('offline.title')}</p>
        <p className="mb-4 font-mono text-xs text-smoke-400">{t('offline.noAccounts')}</p>
        <button onClick={onPlayOffline} className="mt-6 font-mono text-sm text-gold-400 underline">
          {t('offline.play')} →
        </button>
      </div>
    </div>
  );
}
