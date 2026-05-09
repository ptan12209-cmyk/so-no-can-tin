"use client";

import { Search } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = 'Tìm kiếm...' }: SearchBarProps) {
  return (
    <div className="relative">
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-ai-secondary)]"
        size={20}
        strokeWidth={1.5}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full min-h-[48px] text-[0.95rem] pl-12 pr-4 py-3",
          "rounded-md bg-[var(--color-ai-surface)] border border-[var(--color-ai-secondary)]/30",
          "focus:outline-none focus:border-[var(--color-ai-tertiary)] focus:ring-1 focus:ring-[var(--color-ai-tertiary)]",
          "text-[var(--color-ai-primary)] placeholder:text-[var(--color-ai-secondary)]/60",
          "font-sans transition-colors"
        )}
      />
    </div>
  );
}
