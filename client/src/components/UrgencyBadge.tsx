import type { Urgency } from '../types';
import { URGENCY_META } from '../lib/constants';
import { cn } from '../lib/utils';

interface UrgencyBadgeProps {
  urgency: Urgency;
  className?: string;
}

export function UrgencyBadge({ urgency, className }: UrgencyBadgeProps) {
  const meta = URGENCY_META[urgency];
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        meta.badgeClasses,
        className,
      )}
    >
      {meta.label} urgency
    </span>
  );
}
