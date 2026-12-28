import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorldStore } from '../world/worldStore.js';
import { Trend } from '../Trend.js';
import type { HudItem } from './helpItems.js';
import './help.css';

export interface HudFigure {
  item: HudItem;
  value: ReactNode;
  /** How far it is from the end of the last turn. */
  change?: number;
  isAlert?: boolean;
}

/** What is open about the figures; pressing anywhere else or hitting Escape closes it. */
function useOpenItem() {
  const [openItem, setOpenItem] = useState<HudItem | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!openItem) return;
    const onPress = ({ target }: PointerEvent) => {
      if (!ref.current?.contains(target as Node)) setOpenItem(null);
    };
    const onKey = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') setOpenItem(null);
    };
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [openItem]);
  return { ref, openItem, setOpenItem };
}

/** The line of figures over the map; pressing one says what it is and what moves it. */
export function HudFigures({ figures }: { figures: readonly HudFigure[] }) {
  const { t } = useTranslation();
  const { ref, openItem, setOpenItem } = useOpenItem();
  const openPanel = useWorldStore((s) => s.open);
  const helpId = useId();
  const openHelp = () => {
    setOpenItem(null);
    openPanel('help');
  };
  return (
    <div ref={ref} className="hud-figures">
      <div className="hud-line">
        {figures.map(({ item, value, change, isAlert }) => (
          <button
            key={item}
            type="button"
            className="hud-reading"
            data-alert={isAlert || undefined}
            aria-expanded={openItem === item}
            aria-controls={openItem === item ? helpId : undefined}
            onClick={() => setOpenItem(openItem === item ? null : item)}
          >
            <span className="hud-label">{t(`conquest.help.item.${item}.name`)}</span>
            <span className="hud-value">
              {value}
              {!!change && <Trend change={change} isWorseUp={item === 'crime'} />}
            </span>
          </button>
        ))}
      </div>
      {openItem && (
        <div key={openItem} id={helpId} className="hud-help" role="status">
          <h2>{t(`conquest.help.item.${openItem}.name`)}</h2>
          <p>{t(`conquest.help.item.${openItem}.what`)}</p>
          <p>{t(`conquest.help.item.${openItem}.how`)}</p>
          <button type="button" onClick={openHelp}>
            {t('conquest.help.more')}
          </button>
        </div>
      )}
    </div>
  );
}
