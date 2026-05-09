"use client";

import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
}

export default function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-[var(--color-ai-secondary)]/10",
        className
      )}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-[var(--color-ai-surface)] rounded-lg p-[24px] border border-slate-200 shadow-sm space-y-3">
      <div className="flex justify-between items-center">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-6 w-24" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div>
      <div className="text-center mb-8 pt-4 space-y-2">
        <Skeleton className="h-3 w-32 mx-auto" />
        <Skeleton className="h-14 w-48 mx-auto" />
      </div>
      <Skeleton className="h-12 w-full mb-6" />
      <Skeleton className="h-14 w-full mb-6" />
      <div className="space-y-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
