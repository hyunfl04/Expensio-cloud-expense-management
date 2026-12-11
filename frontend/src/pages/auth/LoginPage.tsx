import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button, Input } from '@/components/ui';
import { useApp } from '@/contexts/AppContext';

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Company email is required.')
    .email('Please enter a valid company email address.'),
  password: z
    .string()
    .min(1, 'Password cannot be empty.')
    .min(6, 'Password must be at least 6 characters.'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  { label: 'Employee', email: 'alex.nguyen@techviet.vn' },
  { label: 'Manager', email: 'sarah.tran@techviet.vn' },
  { label: 'Accountant', email: 'minh.le@techviet.vn' },
  { label: 'Admin', email: 'hoang.pham@techviet.vn' },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginAsDemoEmail } = useApp();

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    await new Promise((resolve) => setTimeout(resolve, 450));

    // Simulate invalid credential check for explicit spec validation demonstration
    if (values.password === 'wrongpass') {
      setAuthError('Invalid email or password. Please verify your credentials.');
      return;
    }

    loginAsDemoEmail(values.email);
    toast.success('Signed in to Expensio');
    navigate('/dashboard');
  };

  return (
    <AuthLayout
      title="Sign in to Expensio"
      subtitle="Enter your company credentials to access your expense workspace."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {authError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-[#DC5252]/30 bg-[#FEF2F2] px-3.5 py-3 text-[13px] text-[#DC5252]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <Input
          label="Company Email"
          type="email"
          requiredMark
          placeholder="alex.nguyen@techviet.vn"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          requiredMark
          placeholder="Enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="text-[#64748B] hover:text-[#172B4D] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          }
          {...register('password')}
        />

        <div className="flex items-center justify-between text-[13px]">
          <label className="inline-flex items-center gap-2 text-[#64748B] cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
              {...register('rememberMe')}
            />
            <span>Remember me</span>
          </label>
          <Link
            to="/forgot-password"
            className="font-medium text-[#2563EB] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? 'Signing In...' : 'Sign In'}
        </Button>

        {/* Demo role quick-fill helper */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Quick Demo Fill (Role Preview)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.label}
                type="button"
                onClick={() => {
                  setValue('email', account.email, { shouldValidate: true });
                  setValue('password', 'Expensio@2026', { shouldValidate: true });
                  setAuthError(null);
                }}
                className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-left text-[12px] font-medium text-[#172B4D] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
              >
                {account.label}
              </button>
            ))}
          </div>
        </div>

        <p className="pt-1 text-center text-[13px] text-[#64748B]">
          New company on Expensio?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#2563EB] hover:underline"
          >
            Create Company Account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
