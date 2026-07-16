import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <div className="rounded-full bg-navy-50 p-4">
        <Compass className="h-8 w-8 text-navy-500" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-navy-900">Page not found</h1>
      <p className="max-w-sm text-sm leading-6 text-navy-600">
        The page you are looking for does not exist or has moved. Let&apos;s get
        you back to somewhere useful.
      </p>
      <div className="mt-2 flex gap-3">
        <Link to="/" className="btn-primary">
          Go home
        </Link>
        <Link to="/find-support" className="btn-secondary">
          Find support
        </Link>
      </div>
    </div>
  );
}
