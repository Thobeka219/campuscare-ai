import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoadingState } from './LoadingState';

/** Requires a signed-in user; sends visitors to login (and back after). */
export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingState label="Checking your session…" />;
  }
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }
  return <Outlet />;
}

function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <div className="rounded-full bg-red-50 p-4">
        <ShieldOff className="h-8 w-8 text-red-600" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-navy-900">Access restricted</h1>
      <p className="max-w-sm text-sm leading-6 text-navy-600">
        This area is only available to CampusCare administrators. If you think
        you should have access, contact the Student Affairs office.
      </p>
      <Link to="/" className="btn-primary mt-2">
        Back to home
      </Link>
    </div>
  );
}

/**
 * Requires a signed-in STUDENT. Administrators landing on student-only
 * workflows (Find Support, My Requests) are redirected to their
 * dashboard — the backend additionally enforces this with 403s.
 */
export function StudentRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingState label="Checking your session…" />;
  }
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }
  if (user.role !== 'STUDENT') {
    return <Navigate to="/admin" replace />;
  }
  return <Outlet />;
}

/**
 * Requires the ADMIN role. Note: the real enforcement lives in the
 * backend middleware — this only provides a decent user experience.
 */
export function AdminRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingState label="Checking your session…" />;
  }
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }
  if (user.role !== 'ADMIN') {
    return <AccessDenied />;
  }
  return <Outlet />;
}
