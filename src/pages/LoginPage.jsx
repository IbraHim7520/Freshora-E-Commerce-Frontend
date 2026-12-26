import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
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
} from 'react-icons/fa';
import { useAuth } from '../utils/useAuth';
import envConfig from '../utils/env.config';

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { setUserData, refreshUser } = useAuth();

  const loginMutate = useMutation({
    mutationKey: ['user-login'],
    mutationFn: async (loginData) => {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
        credentials: 'include',
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data?.success === false) {
        throw new Error(data.message || 'Login failed');
      }

      return data;
    },
    onSuccess: async (data) => {
      let resolvedUserData = data?.data ?? null;

      try {
        if (typeof refreshUser === 'function') {
          await refreshUser();
        } else {
          const meResponse = await fetch(`${API_BASE_URL}/auth/me`, {
            credentials: 'include',
          });
          const meData = await meResponse.json().catch(() => ({}));

          if (meResponse.ok && meData?.success) {
            resolvedUserData = meData.data ?? null;
            setUserData(resolvedUserData);
          } else if (resolvedUserData) {
            setUserData(resolvedUserData);
          }
        }
      } catch {
        if (resolvedUserData) {
          setUserData(resolvedUserData);
        }
      }

      toast.success(data.message || 'Login successful');
      form.reset();

      const fromPath = location.state?.from?.pathname;
      const isAdmin =
        resolvedUserData?.user?.role?.toLowerCase() === 'admin';
      const destination =
        fromPath && fromPath !== '/login'
          ? fromPath
          : isAdmin
            ? '/dashboard'
            : '/';

      navigate(destination, { replace: true });
    },
    onError: (error) => {
      toast.error(error.message || 'Login failed');
    },
  });

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    onSubmit: async ({ value }) => {
      await loginMutate.mutateAsync(value);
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
            Welcome Back!
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Sign in to access your orders, wishlist, and recommendations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toast('Google login is not configured yet')}
          className="mb-5 flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-white px-3 text-xs font-semibold text-slate-700 transition-all hover:bg-emerald-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:h-10"
        >
          <FaGoogle className="text-xs text-rose-500" aria-hidden="true" />
          <span>Google</span>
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
          className="space-y-3.5"
        >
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
              onChange: ({ value }) =>
                value ? undefined : 'Password is required',
            }}
          >
            {(field) => {
              const hasError =
                field.state.meta.isTouched && field.state.meta.errors.length > 0;

              return (
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor={field.name}
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Password
                    </label>

                    <Link
                      to="/forgot-password"
                      className="text-[11px] font-semibold text-emerald-600 transition-colors hover:text-emerald-700"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative">
                    <FaLock
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                      aria-hidden="true"
                    />

                    <input
                      id={field.name}
                      type={showPassword ? 'text' : 'password'}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      aria-invalid={hasError || undefined}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 sm:h-10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-xs text-slate-400 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showPassword ? (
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

          <form.Field name="rememberMe">
            {(field) => (
              <div className="flex items-center">
                <label className="flex cursor-pointer select-none items-center gap-2">
                  <input
                    type="checkbox"
                    name={field.name}
                    checked={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.checked)}
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 text-emerald-600 accent-emerald-600 focus:ring-emerald-500"
                  />

                  <span className="text-xs font-medium text-slate-600">
                    Remember me on this device
                  </span>
                </label>
              </div>
            )}
          </form.Field>

          <button
            type="submit"
            disabled={loginMutate.isPending}
            className="mt-1 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:text-sm"
          >
            <span>{loginMutate.isPending ? 'Signing In...' : 'Sign In'}</span>
            {!loginMutate.isPending && (
              <FaArrowRight className="text-xs" aria-hidden="true" />
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-bold text-emerald-600 transition-colors hover:text-emerald-700"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}