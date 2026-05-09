"use client";

type SortOption = 'name' | 'debt-desc' | 'recent';

interface SortBarProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

const options: { value: SortOption; label: string }[] = [
  { value: 'debt-desc', label: 'Nợ cao nhất' },
  { value: 'name', label: 'Tên A-Z' },
  { value: 'recent', label: 'Gần đây' },
];

export default function SortBar({ value, onChange }: SortBarProps) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1.5 text-[0.72rem] font-mono uppercase tracking-wider rounded-md border transition-colors ${
            value === opt.value
              ? 'border-[var(--color-ai-tertiary)] text-[var(--color-ai-tertiary)] bg-[var(--color-ai-tertiary)]/5'
              : 'border-[var(--color-ai-secondary)]/20 text-[var(--color-ai-secondary)] hover:border-[var(--color-ai-secondary)]/40'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export type { SortOption };
