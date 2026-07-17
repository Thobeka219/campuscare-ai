import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

interface SkeletonProps {
  className?: string;
}

/** Pulsing placeholder block used while real content loads. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse rounded-lg bg-navy-100/80', className)}
      aria-hidden="true"
    />
  );
}

/** Screen-reader announcement wrapper for a group of skeletons. */
export function SkeletonGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Card-shaped skeleton matching the standard .card layout. */
export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card space-y-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn('h-4', index === lines - 1 ? 'w-1/2' : 'w-full')}
        />
      ))}
    </div>
  );
}
