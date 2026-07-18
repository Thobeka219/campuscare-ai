import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { z } from 'zod';
import { cn } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../services/http';
import { PageHeader } from '../components/PageHeader';

const loginFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Please enter your password'),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

/**
 * UX-only account-type switch: both options submit to the same login
 * endpoint, and the redirect + all access control follow the
 * AUTHENTICATED role from the backend — never the selected tab.
 */
type AccountTab = 'STUDENT' | 'ADMIN';

const TAB_COPY: Record<
  AccountTab,
  { title: string; description: string }
> = {
  STUDENT: {
    title: 'Student sign in',
    description: 'Access your support requests and recommendations.',
  },
  ADMIN: {
    title: 'Admin sign in',
    description:
      'Access the administrator dashboard and review student support requests.',
  },
};

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState<AccountTab>('STUDENT');
  const [serverError, setServerError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const user = await login(values);
      // Redirect by the AUTHENTICATED role, never by the selected tab.
      navigate(from ?? (user.role === 'ADMIN' ? '/admin' : '/find-support'), {
        replace: true,
      });
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Sign-in failed. Please try again.',
      );
    }
  });

  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        title={TAB_COPY[tab].title}
        description={TAB_COPY[tab].description}
      />
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        onSubmit={onSubmit}
        noValidate
        className="card space-y-5 p-6 sm:p-8"
      >
        <div
          role="group"
          aria-label="Account type"
          className="grid grid-cols-2 gap-1 rounded-xl bg-navy-50 p-1"
        >
          <button
            type="button"
            onClick={() => setTab('STUDENT')}
            aria-pressed={tab === 'STUDENT'}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600',
              tab === 'STUDENT'
                ? 'bg-white text-navy-900 shadow-sm ring-1 ring-inset ring-navy-200'
                : 'text-navy-600 hover:text-navy-900',
            )}
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Student sign in
          </button>
          <button
            type="button"
            onClick={() => setTab('ADMIN')}
            aria-pressed={tab === 'ADMIN'}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600',
              tab === 'ADMIN'
                ? 'bg-white text-navy-900 shadow-sm ring-1 ring-inset ring-navy-200'
                : 'text-navy-600 hover:text-navy-900',
            )}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Admin sign in
          </button>
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {serverError}
          </p>
        )}

        <div>
          <label htmlFor="login-email" className="label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className={cn('input', errors.email && 'input-error')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-sm text-red-700"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className="label">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            className={cn('input', errors.password && 'input-error')}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'login-password-error' : undefined
            }
            {...register('password')}
          />
          {errors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1.5 text-sm text-red-700"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Sign in
            </>
          )}
        </button>

        {tab === 'STUDENT' ? (
          <p className="text-center text-sm text-navy-600">
            New to CampusCare?{' '}
            <Link
              to="/register"
              className="font-semibold text-emerald-800 underline-offset-2 hover:underline"
            >
              Create a student account
            </Link>
          </p>
        ) : (
          <p className="text-center text-sm text-navy-500">
            Administrator accounts are assigned by the university.
          </p>
        )}
      </motion.form>
    </div>
  );
}
