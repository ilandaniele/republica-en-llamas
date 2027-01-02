import type { EffectMark } from './labels.js';
import { Icon } from '../../components/Icon.js';
import type { IconName } from '../../components/Icon.js';
import './effectChips.css';

const FIGURE_ICONS: Record<string, IconName> = {
  action: 'circle',
  funds: 'coins',
  renown: 'personStar',
  security: 'shield',
  energy: 'battery',
  support: 'thumbUp',
  approval: 'thumbUp',
  unrest: 'fist',
  heat: 'siren',
  rank: 'medal',
  supplies: 'crate',
  momentum: 'bolt',
  inflation: 'priceTag',
  dollar: 'dollar',
  unemployment: 'briefcase',
  deficit: 'scale',
  markets: 'chartBar',
  reserves: 'bank',
};

/** What an order or an answer changes, one chip each: the sign and the colour both say if it is good news. */
export function EffectChips({ marks }: { marks: readonly EffectMark[] }) {
  if (!marks.length) return null;
  return (
    <span className="effect-chips">
      {marks.map(({ key, text, tone }, index) => (
        <span key={text}>
          {index > 0 && <span className="sr-only">, </span>}
          <span className="effect-chip" data-tone={tone}>
            {key && FIGURE_ICONS[key] && <Icon name={FIGURE_ICONS[key]} />}
            {text}
          </span>
        </span>
      ))}
    </span>
  );
}
