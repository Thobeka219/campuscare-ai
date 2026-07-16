import type { RequestStatus } from '../types';
import { STATUS_META } from '../lib/constants';
import { cn } from '../lib/utils';

interface StatusBadgeProps {
  status: RequestStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        meta.badgeClasses,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}
