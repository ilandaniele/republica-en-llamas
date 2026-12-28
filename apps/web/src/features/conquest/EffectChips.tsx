import type { EffectMark } from './labels.js';
import './effectChips.css';

/** What an order or an answer changes, one chip each: the sign and the colour both say if it is good news. */
export function EffectChips({ marks }: { marks: readonly EffectMark[] }) {
  if (!marks.length) return null;
  return (
    <span className="effect-chips">
      {marks.map(({ text, tone }, index) => (
        <span key={text}>
          {index > 0 && <span className="sr-only">, </span>}
          <span className="effect-chip" data-tone={tone}>
            {text}
          </span>
        </span>
      ))}
    </span>
  );
}
