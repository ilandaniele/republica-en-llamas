import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isLowerOffice, PRESS_COOLDOWN_TURNS, pressBlock, pressOptions } from '@republica/game-engine';
import type { EventCard, GameState, PressAction } from '@republica/game-engine';
import { usePersistentToggle } from '../../../hooks/usePersistentToggle.js';
import { useGameStore } from '../../../stores/gameStore.js';
import { DisclosureCaret } from '../variables/DisclosureCaret.js';
import { PressAftermathLine, PressChanges } from './PressEffects.js';
import { PressOptionButton } from './PressOptionButton.js';
import './press.css';
import { Icon } from '../../../components/Icon.js';

interface PressPanelProps {
  state: GameState;
  card: EventCard;
  /** True while something else has the player's attention: a transition, a dialog, the tutorial. */
  paused: boolean;
}

/** What the government can do with the media while the card waits. */
export function PressPanel({ state, card, paused }: PressPanelProps) {
  const { t } = useTranslation();
  const [open, toggle] = usePersistentToggle('press.panelOpen', false);
  const [picked, setPicked] = useState<PressAction | null>(null);
  const isCrisisExpress = useGameStore((s) => s.isCrisisExpress);
  const takePressAction = useGameStore((s) => s.takePressAction);
  const resultRef = useRef<HTMLDivElement>(null);
  const contentId = useId();

  const { lastPress, activeSpins } = state.media;
  const approvalStat = isLowerOffice(state) ? 'support' : 'popularity';
  const block = pressBlock(state, card);
  const count = block?.reason === 'cooldown' ? block.turns : undefined;
  const options = block ? [] : pressOptions(state, isCrisisExpress);

  const confirm = (action: PressAction) => {
    takePressAction(action);
    setPicked(null);
    // The button goes away with the action: the result takes its focus.
    resultRef.current?.focus();
  };

  return (
    <section className="pixel-border mt-4 bg-navy-800" aria-label={t('press.title')}>
      <button
        type="button"
        className="press-toggle"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={toggle}
      >
        <span className="text-lg text-celeste-light">
          <Icon name="mic" /> {t('press.title')}
        </span>
        <span className={`flex items-center gap-2 text-base ${block ? 'text-smoke-300' : 'text-gold-400'}`}>
          {t(`press.status.${block?.reason ?? 'ready'}`, { count })}
          <DisclosureCaret open={open} />
        </span>
      </button>
      <div id={contentId} hidden={!open} className="p-3 pt-1 text-base leading-snug">
        <div ref={resultRef} tabIndex={-1} role="status" className="outline-none">
          {lastPress && (
            <div className="mb-3 bg-navy-700 p-3">
              <p className="text-smoke-100">
                {t('press.last', { turn: lastPress.turn, action: t(`press.${lastPress.action}.name`) })}
              </p>
              <PressChanges changes={lastPress.changes} />
            </div>
          )}
        </div>
        {activeSpins.map(({ id, popularityMod, turnsRemaining }) => (
          <p key={id} className="mb-3">
            <span className="text-smoke-400">{t('press.later')} </span>
            <PressAftermathLine
              aftermath={{ popularityPerTurn: popularityMod, turns: turnsRemaining }}
              stat={approvalStat}
            />
          </p>
        ))}
        <p className="text-smoke-200">
          {block
            ? t(`press.block.${block.reason}`, { count })
            : t('press.intro', { turns: PRESS_COOLDOWN_TURNS })}
        </p>
        {options.length > 0 && (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {options.map((option) => (
              <li key={option.action}>
                <PressOptionButton
                  option={option}
                  approvalStat={approvalStat}
                  selected={option.action === picked}
                  paused={paused}
                  onSelect={() => setPicked(option.action)}
                  onConfirm={() => confirm(option.action)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
