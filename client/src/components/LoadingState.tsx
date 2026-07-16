import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Loading…' }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-16"
    >
      <Loader2
        className="h-8 w-8 animate-spin text-emerald-700"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-navy-600">{label}</p>
    </div>
  );
}
