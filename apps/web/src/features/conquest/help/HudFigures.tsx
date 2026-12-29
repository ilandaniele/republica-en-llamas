import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon.js';
import type { IconName } from '../../../components/Icon.js';
import type { Tone } from '../national/economyReadings.js';
import { useWorldStore } from '../world/worldStore.js';
import { Trend } from '../Trend.js';
import type { HudItem } from './helpItems.js';
import './hudFigures.css';

export interface HudFigure {
  item: HudItem;
  icon: IconName;
  value: string | number;
  tone?: Tone;
  /** How far it is from the end of the last turn. */
  change?: number;
  isWorseUp?: boolean;
  /** What it means today, said first when it is pressed. */
  note?: string;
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

interface Props {
  figures: readonly HudFigure[];
  /** The country's go along the top; the player's own are coins next to their name. */
  kind: 'country' | 'yours';
}

/** A row of figures, each with its icon; pressing one says what it is and what moves it. */
export function HudFigures({ figures, kind }: Props) {
  const { t } = useTranslation();
  const { ref, openItem, setOpenItem } = useOpenItem();
  const openPanel = useWorldStore((s) => s.open);
  const helpId = useId();
  const note = figures.find(({ item }) => item === openItem)?.note;
  const openHelp = () => {
    setOpenItem(null);
    openPanel('help');
  };
  return (
    <div
      ref={ref}
      className="hud-figures"
      data-kind={kind}
      role="group"
      aria-label={t(`conquest.play.${kind}`)}
    >
      <div className="hud-line">
        {figures.map(({ item, icon, value, tone, change, isWorseUp }) => (
          <button
            key={item}
            type="button"
            className="hud-reading"
            data-tone={tone}
            aria-expanded={openItem === item}
            aria-controls={openItem === item ? helpId : undefined}
            onClick={() => setOpenItem(openItem === item ? null : item)}
          >
            <span className="hud-icon">
              <Icon name={icon} />
            </span>
            <span className="hud-label">{t(`conquest.play.short.${item}`)}</span>
            <span key={value} className="hud-value">
              {value}
              {!!change && <Trend change={change} isWorseUp={isWorseUp ?? false} />}
            </span>
          </button>
        ))}
      </div>
      {openItem && (
        <div key={openItem} id={helpId} className="hud-help" role="status">
          <h2>{t(`conquest.help.item.${openItem}.name`)}</h2>
          {note && <p className="hud-note">{note}</p>}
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
