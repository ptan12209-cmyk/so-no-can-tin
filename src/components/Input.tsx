"use client";

import { type InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        {label && (
          <label className="font-mono text-[0.72rem] text-[var(--color-ai-secondary)] uppercase tracking-wider">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full px-[16px] py-[12px] min-h-[48px] rounded-md text-[0.95rem] font-sans bg-[var(--color-ai-surface)]",
            "border border-[var(--color-ai-secondary)] text-[var(--color-ai-primary)]",
            "focus:outline-none focus:border-[var(--color-ai-tertiary)] focus:ring-1 focus:ring-[var(--color-ai-tertiary)]",
            "placeholder:text-slate-400 disabled:opacity-50 disabled:bg-slate-50 transition-colors",
            error && "border-red-500 focus:border-red-500 focus:ring-red-500",
            className
          )}
          {...props}
        />
        {error && <span className="text-xs text-red-500">{error}</span>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export default Input;
