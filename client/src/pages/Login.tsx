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

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const from =
    (location.state as { from?: string } | null)?.from ?? '/find-support';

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
      await login(values);
      navigate(from, { replace: true });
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
        title="Sign in"
        description="Access your support requests and recommendations."
      />
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        onSubmit={onSubmit}
        noValidate
        className="card space-y-5 p-6 sm:p-8"
      >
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
            <p id="login-email-error" role="alert" className="mt-1.5 text-sm text-red-700">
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

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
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

        <p className="text-center text-sm text-navy-600">
          New to CampusCare?{' '}
          <Link
            to="/register"
            className="font-semibold text-emerald-800 underline-offset-2 hover:underline"
          >
            Create a student account
          </Link>
        </p>
      </motion.form>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.12, ease: 'easeOut' }}
        aria-labelledby="account-types-heading"
        className="mt-6 rounded-2xl border border-navy-100 bg-navy-50/60 p-5 sm:p-6"
      >
        <h2
          id="account-types-heading"
          className="text-sm font-semibold uppercase tracking-wide text-navy-700"
        >
          Account types
        </h2>

        <div className="mt-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-navy-900">Students</h3>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-navy-600 marker:text-navy-300">
            <li>
              New to CampusCare AI? Create a student account on the{' '}
              <Link
                to="/register"
                className="font-medium text-emerald-800 underline-offset-2 hover:underline"
              >
                Register page
              </Link>
              .
            </li>
            <li>
              Once registered, sign in to submit support requests and view
              your recommendations.
            </li>
          </ul>
        </div>

        <div className="mt-5 border-t border-navy-100 pt-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-100 text-navy-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-navy-900">
              Administrators
            </h3>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-navy-600 marker:text-navy-300">
            <li>Administrator accounts are assigned by the university.</li>
            <li>Administrators cannot register through the public website.</li>
            <li>Sign in above using your assigned administrator credentials.</li>
          </ul>
        </div>
      </motion.section>
    </div>
  );
}
