import { useTranslation } from 'react-i18next';
import type { PressOption, PressStat } from '@republica/game-engine';
import { PressAftermathLine, PressChanges } from './PressEffects.js';
import { pressStatKey } from './pressStatKey.js';

interface PressOptionButtonProps {
  option: PressOption;
  approvalStat: PressStat;
  selected: boolean;
  paused: boolean;
  onSelect: () => void;
  onConfirm: () => void;
}

/** An action with what it costs and brings; choosing it asks for confirmation right below. */
export function PressOptionButton({
  option: { action, changes, aftermath, lacking },
  approvalStat,
  selected,
  paused,
  onSelect,
  onConfirm,
}: PressOptionButtonProps) {
  const { t } = useTranslation();
  const name = t(`press.${action}.name`);
  const isPicked = selected && !lacking;
  return (
    <>
      <button
        type="button"
        className="press-option"
        aria-pressed={isPicked}
        disabled={paused || lacking !== null}
        onClick={onSelect}
      >
        <strong className={`block text-lg leading-snug ${lacking ? 'text-smoke-400' : 'text-gold-400'}`}>
          {name}
        </strong>
        {lacking ? (
          <span className="block text-smoke-200">
            {t('press.lacking', { stat: t(pressStatKey(lacking)) })}
          </span>
        ) : (
          <>
            {isPicked && <span className="block text-smoke-300">{t(`press.${action}.description`)}</span>}
            <span className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              <span className="text-smoke-400">{t('press.now')}</span>
              <PressChanges changes={changes} />
              <span className="text-smoke-400">{t('press.later')}</span>
              <PressAftermathLine aftermath={aftermath} stat={approvalStat} />
            </span>
          </>
        )}
      </button>
      {isPicked && (
        <button type="button" className="press-confirm" disabled={paused} onClick={onConfirm}>
          {t('press.confirm', { action: name })}
        </button>
      )}
    </>
  );
}
