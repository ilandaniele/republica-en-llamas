export function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="conquest-icon-button" onClick={onClick} aria-label={label}>
      <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
        <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}
