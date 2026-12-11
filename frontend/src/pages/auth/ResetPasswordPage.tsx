import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button, Input } from '@/components/ui';

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [completed, setCompleted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 450));
    setCompleted(true);
    toast.success('Password updated successfully');
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password to protect your Expensio workspace account."
    >
      {completed ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[#16A36A]/25 bg-[#ECFDF5] p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A36A]" />
            <div className="text-[13.5px] text-[#172B4D]">
              <p className="font-semibold">Password reset complete</p>
              <p className="mt-1 text-[#64748B]">
                Your password has been updated. You can now sign in with your new credentials.
              </p>
            </div>
          </div>
          <Button size="lg" className="w-full" onClick={() => navigate('/login')}>
            Go to Sign In
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            requiredMark
            placeholder="Minimum 8 characters"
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

          <Input
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            requiredMark
            placeholder="Re-enter new password"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button
            type="submit"
            size="lg"
            loading={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? 'Updating Password...' : 'Reset Password'}
          </Button>

          <p className="pt-2 text-center text-[13px] text-[#64748B]">
            <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
};
