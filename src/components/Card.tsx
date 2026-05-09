"use client";

import { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "bg-[var(--color-ai-surface)] text-[var(--color-ai-primary)] rounded-lg p-[24px] border border-slate-200 shadow-sm",
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = 'Card';

export default Card;
