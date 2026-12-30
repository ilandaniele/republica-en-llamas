import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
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

/** Time to cross the row without opening anything, and to reach what has opened. */
const HOVER_MS = 120;
const LEAVE_MS = 220;

/**
 * What is open about the figures. Resting the mouse on one opens it and leaving closes it; pressing it keeps it
 * open until the player presses anywhere else or hits Escape.
 */
function useOpenItem() {
  const [openItem, setOpenItem] = useState<HudItem | null>(null);
  const [isPinned, setIsPinned] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const later = (action: () => void, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(action, delay);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const close = () => {
    window.clearTimeout(timer.current);
    setOpenItem(null);
    setIsPinned(false);
  };
  const press = (item: HudItem) => {
    if (openItem === item && isPinned) return close();
    window.clearTimeout(timer.current);
    setOpenItem(item);
    setIsPinned(true);
  };
  const isMouse = ({ pointerType }: ReactPointerEvent) => pointerType === 'mouse';
  const rest = (event: ReactPointerEvent, item: HudItem) => {
    if (isMouse(event) && !isPinned) later(() => setOpenItem(item), openItem ? 0 : HOVER_MS);
  };
  const leave = (event: ReactPointerEvent) => {
    if (isMouse(event) && !isPinned) later(() => setOpenItem(null), LEAVE_MS);
  };
  const stay = () => window.clearTimeout(timer.current);
  useEffect(() => {
    if (!openItem) return;
    const onPress = ({ target }: PointerEvent) => {
      if (!ref.current?.contains(target as Node)) close();
    };
    const onKey = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [openItem]);
  return { ref, openItem, close, press, rest, leave, stay };
}

interface Props {
  figures: readonly HudFigure[];
  /** The country's go along the top; the player's own are coins next to their name. */
  kind: 'country' | 'yours';
  /** What else there is to know about a figure, under its meaning. */
  details?: (item: HudItem) => ReactNode;
}

const centreOf = (button: HTMLElement) => button.offsetLeft + button.offsetWidth / 2;

/** A row of figures, each with its icon and colour; resting on one or pressing it says what it is and what moves it. */
export function HudFigures({ figures, kind, details }: Props) {
  const { t } = useTranslation();
  const { ref, openItem, close, press, rest, leave, stay } = useOpenItem();
  const [centre, setCentre] = useState(0);
  const openPanel = useWorldStore((s) => s.open);
  const helpId = useId();
  const note = figures.find(({ item }) => item === openItem)?.note;
  const openHelp = () => {
    close();
    openPanel('help');
  };
  return (
    <div
      ref={ref}
      className="hud-figures"
      data-kind={kind}
      role="group"
      aria-label={t(`conquest.play.guide.${kind}.title`)}
      style={{ '--at': `${centre}px` } as CSSProperties}
      onPointerLeave={leave}
    >
      <div className="hud-line">
        {figures.map(({ item, icon, value, tone, change, isWorseUp }) => (
          <button
            key={item}
            type="button"
            className="hud-reading"
            data-item={item}
            data-tone={tone}
            aria-expanded={openItem === item}
            aria-controls={openItem === item ? helpId : undefined}
            onPointerEnter={(event) => {
              setCentre(centreOf(event.currentTarget));
              rest(event, item);
            }}
            onClick={(event) => {
              setCentre(centreOf(event.currentTarget));
              press(item);
            }}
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
        <div id={helpId} className="hud-help" data-item={openItem} role="status" onPointerEnter={stay}>
          <h2>{t(`conquest.help.item.${openItem}.name`)}</h2>
          {note && <p className="hud-note">{note}</p>}
          <p>{t(`conquest.help.item.${openItem}.what`)}</p>
          <p>{t(`conquest.help.item.${openItem}.how`)}</p>
          {details?.(openItem)}
          <button type="button" onClick={openHelp}>
            {t('conquest.help.more')}
          </button>
        </div>
      )}
    </div>
  );
}
