import { CircleAlert, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this information. Please try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50/60 px-6 py-16 text-center"
    >
      <div className="rounded-full bg-red-100 p-3">
        <CircleAlert className="h-6 w-6 text-red-700" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-navy-900">{title}</h2>
      <p className="max-w-sm text-sm text-navy-600">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-2">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}
