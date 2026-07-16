import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
      <div className="rounded-full bg-navy-50 p-3">
        <Inbox className="h-6 w-6 text-navy-500" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-navy-900">{title}</h2>
      <p className="max-w-sm text-sm text-navy-600">{message}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
