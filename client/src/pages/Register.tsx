import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, UserPlus } from 'lucide-react';
import { z } from 'zod';
import { CAMPUSES } from '../lib/constants';
import { cn } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../services/http';
import { PageHeader } from '../components/PageHeader';

const registerFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Please enter your full name').max(100),
    email: z.string().trim().email('Please enter a valid email address'),
    studentNumber: z
      .string()
      .trim()
      .regex(/^[0-9]{7,10}$/, 'Student number must be 7–10 digits'),
    campus: z
      .string()
      .refine((v) => (CAMPUSES as readonly string[]).includes(v), {
        message: 'Please select your campus',
      }),
    programme: z
      .string()
      .trim()
      .min(2, 'Please enter your programme')
      .max(120),
    phone: z.string().trim().max(20).optional(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72)
      .regex(/[A-Za-z]/, 'Password must contain a letter')
      .regex(/[0-9]/, 'Password must contain a number'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine(
    (values) => {
      const cleaned = (values.phone ?? '').replace(/[\s()-]/g, '');
      return cleaned === '' || /^(\+27\d{9}|0\d{9})$/.test(cleaned);
    },
    {
      message:
        'Please enter a valid South African phone number (e.g. 082 123 4567)',
      path: ['phone'],
    },
  );

type RegisterFormValues = z.infer<typeof registerFormSchema>;

export function Register() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      studentNumber: '',
      campus: '',
      programme: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await registerAccount({
        name: values.name,
        email: values.email,
        studentNumber: values.studentNumber,
        campus: values.campus,
        programme: values.programme,
        phone: values.phone?.trim() ? values.phone.trim() : undefined,
        password: values.password,
      });
      navigate('/find-support', { replace: true });
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Registration failed. Please try again.',
      );
    }
  });

  const fieldError = (id: string, message?: string) =>
    message ? (
      <p id={id} role="alert" className="mt-1.5 text-sm text-red-700">
        {message}
      </p>
    ) : null;

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="Create your student account"
        description="Your profile details are used to route your concerns and are only shared with the support staff who help you."
      />
      <p className="-mt-4 mb-6 text-sm text-navy-500">
        Student accounts are self-service. Administrator accounts are created
        by the university.
      </p>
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

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-name" className="label">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              className={cn('input', errors.name && 'input-error')}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'reg-name-error' : undefined}
              {...register('name')}
            />
            {fieldError('reg-name-error', errors.name?.message)}
          </div>

          <div>
            <label htmlFor="reg-student-number" className="label">
              Student number
            </label>
            <input
              id="reg-student-number"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              className={cn('input', errors.studentNumber && 'input-error')}
              aria-invalid={Boolean(errors.studentNumber)}
              aria-describedby={
                errors.studentNumber ? 'reg-student-number-error' : undefined
              }
              {...register('studentNumber')}
            />
            {fieldError(
              'reg-student-number-error',
              errors.studentNumber?.message,
            )}
          </div>

          <div>
            <label htmlFor="reg-campus" className="label">
              Campus
            </label>
            <select
              id="reg-campus"
              className={cn('input', errors.campus && 'input-error')}
              aria-invalid={Boolean(errors.campus)}
              aria-describedby={errors.campus ? 'reg-campus-error' : undefined}
              {...register('campus')}
            >
              <option value="">Select your campus…</option>
              {CAMPUSES.map((campus) => (
                <option key={campus} value={campus}>
                  {campus}
                </option>
              ))}
            </select>
            {fieldError('reg-campus-error', errors.campus?.message)}
          </div>

          <div>
            <label htmlFor="reg-programme" className="label">
              Programme / qualification
            </label>
            <input
              id="reg-programme"
              type="text"
              placeholder="e.g. BCom Accounting"
              className={cn('input', errors.programme && 'input-error')}
              aria-invalid={Boolean(errors.programme)}
              aria-describedby={
                errors.programme ? 'reg-programme-error' : undefined
              }
              {...register('programme')}
            />
            {fieldError('reg-programme-error', errors.programme?.message)}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-email" className="label">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              className={cn('input', errors.email && 'input-error')}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'reg-email-error' : undefined}
              {...register('email')}
            />
            {fieldError('reg-email-error', errors.email?.message)}
          </div>

          <div>
            <label htmlFor="reg-phone" className="label">
              Phone number{' '}
              <span className="font-normal text-navy-500">(optional)</span>
            </label>
            <input
              id="reg-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="e.g. 082 123 4567"
              className={cn('input', errors.phone && 'input-error')}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? 'reg-phone-error' : 'reg-phone-hint'
              }
              {...register('phone')}
            />
            <p id="reg-phone-hint" className="mt-1.5 text-xs text-navy-500">
              Only used when you ask support staff to call you back.
            </p>
            {fieldError('reg-phone-error', errors.phone?.message)}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="label">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              className={cn('input', errors.password && 'input-error')}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? 'reg-password-error' : 'reg-password-hint'
              }
              {...register('password')}
            />
            <p id="reg-password-hint" className="mt-1.5 text-xs text-navy-500">
              At least 8 characters, with a letter and a number.
            </p>
            {fieldError('reg-password-error', errors.password?.message)}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="label">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              className={cn('input', errors.confirmPassword && 'input-error')}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword ? 'reg-confirm-error' : undefined
              }
              {...register('confirmPassword')}
            />
            {fieldError('reg-confirm-error', errors.confirmPassword?.message)}
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating your account…
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Create account
            </>
          )}
        </button>

        <p className="text-center text-sm text-navy-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-emerald-800 underline-offset-2 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </motion.form>
    </div>
  );
}
