import { useId, useState } from 'react';
import type { KeyboardEvent, ReactNode, SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon.js';
import { aiErrorText } from './useAi.js';

interface Props {
  label: string;
  placeholder: string;
  hint: string;
  submit: string;
  maxLength: number;
  leftToday: number;
  isPending: boolean;
  error: unknown;
  onSend: (text: string) => void;
  initialText?: string;
  /** Opened by the player, who goes straight to writing. */
  isFocused?: boolean;
  /** Why nothing can be sent now, for a reason of the game. */
  blocked?: string | undefined;
  children?: ReactNode;
}

/** A few words of the player for the AI: how much room is left, how many times today and what went wrong. */
export function AiForm({
  label,
  placeholder,
  hint,
  submit,
  maxLength,
  leftToday,
  isPending,
  error,
  onSend,
  initialText = '',
  isFocused = false,
  blocked,
  children,
}: Props) {
  const { t } = useTranslation();
  const [text, setText] = useState(initialText);
  const id = useId();
  const isOut = leftToday <= 0;
  const failure = isOut ? t('conquest.ai.error.outOfCalls') : error ? aiErrorText(t, error) : null;
  const canSend = !!text.trim() && !isPending && !isOut && !blocked;

  const send = () => canSend && onSend(text.trim());
  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault();
    send();
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };

  return (
    <form className="ai-form" onSubmit={handleSubmit}>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        rows={3}
        value={text}
        maxLength={maxLength}
        placeholder={placeholder}
        readOnly={isPending}
        enterKeyHint="send"
        aria-describedby={`${id}-hint`}
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus={isFocused}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <p className="ai-counter">{t('conquest.ai.counter', { used: text.length, max: maxLength })}</p>
      <p id={`${id}-hint`} className="ai-hint">
        {hint} {!isOut && t('conquest.ai.left', { left: leftToday })}
      </p>
      <p className="ai-status" role="status" data-failed={!!failure && !isPending}>
        {isPending ? t('conquest.ai.thinking') : (failure ?? blocked)}
      </p>
      <button type="submit" className="conquest-button" data-tone="primary" disabled={!canSend}>
        <span>{submit}</span>
        <Icon name="arrowRight" />
      </button>
      {children}
    </form>
  );
}
