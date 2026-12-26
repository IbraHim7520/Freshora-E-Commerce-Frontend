import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  FaArrowRight,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaLock,
  FaStore,
  FaUser,
} from 'react-icons/fa';
import { useAuth } from '../utils/useAuth';
import envConfig from '../utils/env.config';

export default function RegisterPage() {
  const [viewPass, setViewPass] = useState(false);
  const navigate = useNavigate();
  const { setUserData, refreshUser } = useAuth();

  const registerMutation = useMutation({
    mutationKey: ['user-register'],
    mutationFn: async (userData) => {
      const response = await fetch(`${envConfig.BACKEND_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
        credentials: 'include',
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data?.success === false) {
        throw new Error(data.message || 'Registration failed');
      }

      return data;
    },
    onSuccess: async (data) => {
      try {
        if (typeof refreshUser === 'function') {
          await refreshUser();
        } else {
          const meResponse = await fetch(`${envConfig.BACKEND_URL}/auth/me`, {
            credentials: 'include',
          });
          const meData = await meResponse.json().catch(() => ({}));

          if (meResponse.ok && meData?.success) {
            setUserData(meData.data ?? null);
          } else if (data?.data) {
            setUserData(data.data);
          }
        }
      } catch {
        if (data?.data) {
          setUserData(data.data);
        }
      }

      toast.success(data.message || 'Registration successful');
      form.reset();
      navigate('/');
    },
    onError: (error) => {
      toast.error(error.message || 'Something went wrong. Please try again.');
    },
  });

  const form = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    onSubmit: async ({ value }) => {
      const { confirmPassword: _ignored, ...userData } = value;
      await registerMutation.mutateAsync(userData);
    },
  });

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-emerald-50/30 px-3 py-6 sm:px-4 sm:py-10 md:px-5 lg:px-6">
      <div className="w-full max-w-md rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-6 md:p-7">
        <div className="mb-5 text-center sm:mb-6">
          <Link
            to="/"
            className="mb-3 inline-flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 shadow-sm">
              <FaStore className="text-base text-white" aria-hidden="true" />
            </div>

            <div className="text-left leading-none">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Fresh<span className="text-emerald-600">ora</span>
              </span>
              <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-widest text-emerald-700/80">
                Fresh Everyday
              </p>
            </div>
          </Link>

          <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Create an Account
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Join us today and enjoy fresh daily offers delivered to your door.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toast('Google login is not configured yet')}
          className="mb-5 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:bg-emerald-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <FaGoogle className="text-xs text-rose-500" aria-hidden="true" />
          <span>Continue with Google</span>
        </button>

        <div className="relative mb-5 flex items-center justify-center">
          <div className="w-full border-t border-slate-100" />
          <span className="absolute bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            or email
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="space-y-3"
        >
          <form.Field
            name="username"
            validators={{
              onChange: ({ value }) =>
                value.trim() ? undefined : 'Full name is required',
            }}
          >
            {(field) => {
              const hasError =
                field.state.meta.isTouched && field.state.meta.errors.length > 0;

              return (
                <div>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Full Name
                  </label>

                  <div className="relative">
                    <FaUser
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id={field.name}
                      type="text"
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="John Doe"
                      autoComplete="name"
                      aria-invalid={hasError || undefined}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 sm:h-10"
                    />
                  </div>

                  {hasError && (
                    <p role="alert" className="mt-1 text-xs text-red-500">
                      {field.state.meta.errors.join(', ')}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>

          <form.Field
            name="email"
            validators={{
              onChange: ({ value }) => {
                if (!value.trim()) return 'Email is required';
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                  return 'Enter a valid email address';
                }
                return undefined;
              },
            }}
          >
            {(field) => {
              const hasError =
                field.state.meta.isTouched && field.state.meta.errors.length > 0;

              return (
                <div>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <FaEnvelope
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id={field.name}
                      type="email"
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="name@example.com"
                      autoComplete="email"
                      aria-invalid={hasError || undefined}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 sm:h-10"
                    />
                  </div>

                  {hasError && (
                    <p role="alert" className="mt-1 text-xs text-red-500">
                      {field.state.meta.errors.join(', ')}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>

          <form.Field
            name="password"
            validators={{
              onChange: ({ value }) => {
                if (!value) return 'Password is required';
                if (value.length < 8) {
                  return 'Password must be at least 8 characters';
                }
                return undefined;
              },
            }}
          >
            {(field) => {
              const hasError =
                field.state.meta.isTouched && field.state.meta.errors.length > 0;

              return (
                <div>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <FaLock
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id={field.name}
                      type={viewPass ? 'text' : 'password'}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      aria-invalid={hasError || undefined}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 sm:h-10"
                    />

                    <button
                      type="button"
                      onClick={() => setViewPass((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-xs text-slate-400 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      aria-label={viewPass ? 'Hide password' : 'Show password'}
                    >
                      {viewPass ? (
                        <FaEyeSlash aria-hidden="true" />
                      ) : (
                        <FaEye aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {hasError && (
                    <p role="alert" className="mt-1 text-xs text-red-500">
                      {field.state.meta.errors.join(', ')}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>

          <form.Field
            name="confirmPassword"
            validators={{
              onChangeListenTo: ['password'],
              onChange: ({ value, fieldApi }) => {
                if (!value) return 'Please confirm your password';
                return value === fieldApi.form.getFieldValue('password')
                  ? undefined
                  : 'Passwords do not match';
              },
            }}
          >
            {(field) => {
              const hasError =
                field.state.meta.isTouched && field.state.meta.errors.length > 0;

              return (
                <div>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Confirm Password
                  </label>

                  <div className="relative">
                    <FaLock
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id={field.name}
                      type={viewPass ? 'text' : 'password'}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      aria-invalid={hasError || undefined}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 sm:h-10"
                    />
                  </div>

                  {hasError && (
                    <p role="alert" className="mt-1 text-xs text-red-500">
                      {field.state.meta.errors.join(', ')}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>

          <button
            type="submit"
            disabled={registerMutation.isPending}
            className="mt-4 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:text-sm"
          >
            <span>
              {registerMutation.isPending
                ? 'Creating Account...'
                : 'Create Account'}
            </span>
            {!registerMutation.isPending && (
              <FaArrowRight className="text-xs" aria-hidden="true" />
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold text-emerald-600 transition-colors hover:text-emerald-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}