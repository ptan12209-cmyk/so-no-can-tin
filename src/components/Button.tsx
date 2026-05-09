"use client";

import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-sans transition-colors focus:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none",
          "px-[20px] py-[12px] min-h-[48px] rounded-md text-[0.95rem] font-medium",
          {
            "bg-[var(--color-ai-tertiary)] text-[var(--color-ai-on-primary)] hover:opacity-90": variant === 'primary',
            "bg-[var(--color-ai-secondary)] text-[var(--color-ai-on-primary)] hover:opacity-90": variant === 'secondary',
            "bg-transparent border border-[var(--color-ai-secondary)] text-[var(--color-ai-primary)] hover:bg-slate-100": variant === 'outline',
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export default Button;
