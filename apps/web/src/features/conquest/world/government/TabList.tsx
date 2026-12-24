import type { KeyboardEvent } from 'react';
import { tabId, tabPanelId } from './tabIds.js';

const STEPS: Record<string, (index: number, last: number) => number> = {
  ArrowRight: (index, last) => (index === last ? 0 : index + 1),
  ArrowLeft: (index, last) => (index === 0 ? last : index - 1),
  Home: () => 0,
  End: (_, last) => last,
};

/** Tabs that follow the arrow keys, Home and End. */
export function TabList<Id extends string>({
  label,
  tabs,
  active,
  onChange,
}: {
  label: string;
  tabs: readonly { id: Id; name: string }[];
  active: Id;
  onChange: (id: Id) => void;
}) {
  const move = (event: KeyboardEvent, index: number) => {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const { id } = tabs[step(index, tabs.length - 1)]!;
    onChange(id);
    document.getElementById(tabId(id))?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="gov-tabs">
      {tabs.map(({ id, name }, index) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={tabId(id)}
          aria-selected={id === active}
          aria-controls={id === active ? tabPanelId(id) : undefined}
          tabIndex={id === active ? 0 : -1}
          onClick={() => onChange(id)}
          onKeyDown={(event) => move(event, index)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
