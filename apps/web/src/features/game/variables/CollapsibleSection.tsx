import { useId, type ReactNode } from 'react';
import { usePersistentToggle } from '../../../hooks/usePersistentToggle.js';
import { DisclosureCaret } from './DisclosureCaret.js';

interface CollapsibleSectionProps {
  storageKey: string;
  title: string;
  children: ReactNode;
}

export function CollapsibleSection({ storageKey, title, children }: CollapsibleSectionProps) {
  const [open, toggle] = usePersistentToggle(`indicators.section.${storageKey}`, true);
  const contentId = useId();

  return (
    <section aria-label={title}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={toggle}
        className="flex min-h-[44px] w-full select-none items-center justify-between font-bold uppercase tracking-wide text-smoke-300 transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transform-none lg:hidden"
      >
        <span>{title}</span>
        <DisclosureCaret open={open} />
      </button>
      <div id={contentId} className={`max-lg:[&>div>p:first-child]:hidden ${open ? '' : 'max-lg:hidden'}`}>
        {children}
      </div>
    </section>
  );
}
