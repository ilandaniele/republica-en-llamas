import { useTranslation } from 'react-i18next';
import { usePreferencesStore } from '../stores/preferencesStore.js';
import type { PreferenceKey } from '../stores/preferencesStore.js';

const OPTIONS: PreferenceKey[] = ['reduceMotion', 'hotkeysEnabled', 'extendedTime', 'haptics'];

function PreferenceToggle({ preference }: { preference: PreferenceKey }) {
  const { t } = useTranslation();
  const enabled = usePreferencesStore((s) => s[preference]);
  const toggle = usePreferencesStore((s) => s.toggle);
  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={() => toggle(preference)}
      className="flex min-h-[44px] w-full items-center justify-between gap-3 border border-navy-600 bg-navy-800 px-3 py-2 text-left font-mono text-sm text-smoke-200 hover:bg-navy-700"
    >
      <span>{t(`settings.${preference}`)}</span>
      <span aria-hidden="true" className={enabled ? 'text-gold-400' : 'text-smoke-400'}>
        {t(enabled ? 'common.yes' : 'common.no')}
      </span>
    </button>
  );
}

export function AccessibilitySettings() {
  const { t } = useTranslation();
  return (
    <details className="mt-6 text-left">
      <summary className="inline-flex min-h-[44px] cursor-pointer items-center font-mono text-sm text-smoke-300">
        {t('settings.accessibility')}
      </summary>
      <div className="mt-2 space-y-2">
        {OPTIONS.map((preference) => (
          <PreferenceToggle key={preference} preference={preference} />
        ))}
      </div>
    </details>
  );
}
