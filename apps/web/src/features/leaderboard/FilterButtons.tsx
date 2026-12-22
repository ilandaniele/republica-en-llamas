interface FilterButtonsProps<T extends string> {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function FilterButtons<T extends string>({ label, options, value, onChange }: FilterButtonsProps<T>) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          aria-pressed={value === option.id}
          className={`rounded-lg px-4 py-2 font-mono text-sm transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.97] ${
            value === option.id
              ? 'bg-gold-500 font-bold text-navy-900'
              : 'border border-navy-600 bg-navy-800 text-smoke-400 hover:border-gold-600'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
